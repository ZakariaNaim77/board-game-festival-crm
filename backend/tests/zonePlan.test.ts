import 'dotenv/config';

import {
  describe,
  it,
  expect,
  beforeAll,
  afterEach,
  afterAll,
} from 'vitest';

import request from 'supertest';

import { app } from '../src/app.js';
import { runMigrations } from '../src/db/migrate.js';
import { pool } from '../src/db/connection.js';
import { hashPassword } from '../src/shared/utils/crypto.utils.js';


describe('ZonePlan API', () => {

  const adminEmail = 'zp.admin.test@festival.test';
  const orgaEmail = 'zp.orga.test@festival.test';
  const testPassword = 'TestPassword123!';

  let festivalId: number;
  let zoneTarifaireId: number;
  let adminAgent: ReturnType<typeof request.agent>;
  let orgaAgent: ReturnType<typeof request.agent>;


  beforeAll(async () => {
    await runMigrations();

    await pool.query(
      'DELETE FROM utilisateur WHERE email IN ($1, $2)',
      [adminEmail, orgaEmail],
    );

    const passwordHash = await hashPassword(testPassword);

    await pool.query(
      `INSERT INTO utilisateur (email, mot_de_passe_hash, niveau_role, est_tresorier, est_actif)
       VALUES ($1, $3, 5, TRUE, TRUE), ($2, $3, 4, FALSE, TRUE)`,
      [adminEmail, orgaEmail, passwordHash],
    );

    adminAgent = request.agent(app);
    const adminLogin = await adminAgent
      .post('/api/v1/auth/login')
      .send({ email: adminEmail, motDePasse: testPassword });
    expect(adminLogin.status).toBe(200);

    orgaAgent = request.agent(app);
    const orgaLogin = await orgaAgent
      .post('/api/v1/auth/login')
      .send({ email: orgaEmail, motDePasse: testPassword });
    expect(orgaLogin.status).toBe(200);

    await pool.query(`
      DELETE FROM festival
      WHERE nom = 'Fixture ZonePlan'
    `);

    const festival = await pool.query(`
      INSERT INTO festival (
        nom,
        date_debut,
        date_fin,
        est_courant,
        est_publie
      )
      VALUES (
        'Fixture ZonePlan',
        '2027-06-10',
        '2027-06-12',
        false,
        false
      )
      RETURNING id
    `);

    festivalId = festival.rows[0].id;


    const zoneTarifaire = await pool.query(
      `
      INSERT INTO zone_tarifaire (
        festival_id,
        nom,
        nb_tables_total,
        surface_m2_par_table,
        prix_table_centimes,
        prix_m2_centimes
      )
      VALUES (
        $1,
        'Fixture Tarifaire ZonePlan',
        50,
        4,
        5000,
        1500
      )
      RETURNING id
      `,
      [festivalId]
    );

    zoneTarifaireId = zoneTarifaire.rows[0].id;
  });


  afterEach(async () => {
    await pool.query(`
      DELETE FROM zone_plan
      WHERE nom LIKE 'Zone Plan Test%'
    `);
  });


  afterAll(async () => {
    await pool.query(
      `DELETE FROM zone_tarifaire WHERE id = $1`,
      [zoneTarifaireId]
    );

    await pool.query(
      `DELETE FROM festival WHERE id = $1`,
      [festivalId]
    );

    await pool.query(
      'DELETE FROM utilisateur WHERE email IN ($1, $2)',
      [adminEmail, orgaEmail],
    );

    await pool.end();
  });


  it('GET /api/v1/zones-plan retourne 200', async () => {
    const response = await request(app)
      .get('/api/v1/zones-plan');

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });


  it('POST /api/v1/zones-plan retourne 401 sans authentification', async () => {
    const response = await request(app)
      .post('/api/v1/zones-plan')
      .send({
        festival_id: festivalId,
        zone_tarifaire_id: zoneTarifaireId,
        nom: 'Zone Plan Test Non Auth',
        nb_tables_total: 20,
      });

    expect(response.status).toBe(401);
  });


  it('POST /api/v1/zones-plan retourne 403 si le niveau est inférieur à 5', async () => {
    const response = await orgaAgent
      .post('/api/v1/zones-plan')
      .send({
        festival_id: festivalId,
        zone_tarifaire_id: zoneTarifaireId,
        nom: 'Zone Plan Test Interdite',
        nb_tables_total: 20,
      });

    expect(response.status).toBe(403);
  });


  it('POST /api/v1/zones-plan crée une zone de plan', async () => {
    const response = await adminAgent
      .post('/api/v1/zones-plan')
      .send({
        festival_id: festivalId,
        zone_tarifaire_id: zoneTarifaireId,
        nom: 'Zone Plan Test A',
        nb_tables_total: 20,
      });

    expect(response.status).toBe(201);

    expect(response.body.nom).toBe('Zone Plan Test A');
    expect(response.body.festival_id).toBe(festivalId);
    expect(response.body.zone_tarifaire_id).toBe(zoneTarifaireId);
    expect(response.body.nb_tables_total).toBe(20);
  });


  it('POST avec des données invalides retourne 400', async () => {
    const response = await adminAgent
      .post('/api/v1/zones-plan')
      .send({
        festival_id: festivalId,
        zone_tarifaire_id: zoneTarifaireId,
        nom: '',
        nb_tables_total: -1,
      });

    expect(response.status).toBe(400);
  });

  it('POST retourne 400 si le nombre de tables dépasse la capacité de la zone tarifaire', async () => {
    const response = await adminAgent
      .post('/api/v1/zones-plan')
      .send({
        festival_id: festivalId,
        zone_tarifaire_id: zoneTarifaireId,
        nom: 'Zone Plan Test Too Many Tables',
        nb_tables_total: 51,
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toContain('50 tables disponibles');
  });

  it('POST retourne 400 si les tables déjà affectées réduisent la capacité disponible', async () => {
    const first = await adminAgent
      .post('/api/v1/zones-plan')
      .send({
        festival_id: festivalId,
        zone_tarifaire_id: zoneTarifaireId,
        nom: 'Zone Plan Test Allocation A',
        nb_tables_total: 30,
      });

    expect(first.status).toBe(201);

    const second = await adminAgent
      .post('/api/v1/zones-plan')
      .send({
        festival_id: festivalId,
        zone_tarifaire_id: zoneTarifaireId,
        nom: 'Zone Plan Test Allocation B',
        nb_tables_total: 21,
      });

    expect(second.status).toBe(400);
    expect(second.body.message).toContain('20 tables disponibles');
  });


  it('GET /api/v1/zones-plan/:id masque zone_tarifaire_id sans authentification', async () => {
    const created = await adminAgent
      .post('/api/v1/zones-plan')
      .send({
        festival_id: festivalId,
        zone_tarifaire_id: zoneTarifaireId,
        nom: 'Zone Plan Test GET',
        nb_tables_total: 15,
      });

    const id = created.body.id;

    const response = await request(app)
      .get(`/api/v1/zones-plan/${id}`);

    expect(response.status).toBe(200);
    expect(response.body.id).toBe(id);
    expect(response.body.nom).toBe('Zone Plan Test GET');
    expect(response.body.zone_tarifaire_id).toBeUndefined();
  });


  it('GET /api/v1/zones-plan/:id inclut zone_tarifaire_id pour un membre connecté', async () => {
    const created = await adminAgent
      .post('/api/v1/zones-plan')
      .send({
        festival_id: festivalId,
        zone_tarifaire_id: zoneTarifaireId,
        nom: 'Zone Plan Test GET Auth',
        nb_tables_total: 15,
      });

    const id = created.body.id;

    const response = await orgaAgent
      .get(`/api/v1/zones-plan/${id}`);

    expect(response.status).toBe(200);
    expect(response.body.id).toBe(id);
    expect(response.body.zone_tarifaire_id).toBe(zoneTarifaireId);
  });


  it('GET /api/v1/zones-plan/:id retourne 404 si la zone n’existe pas', async () => {
    const response = await request(app)
      .get('/api/v1/zones-plan/999999');

    expect(response.status).toBe(404);
  });


  it('PUT /api/v1/zones-plan/:id modifie une zone de plan', async () => {
    const created = await adminAgent
      .post('/api/v1/zones-plan')
      .send({
        festival_id: festivalId,
        zone_tarifaire_id: zoneTarifaireId,
        nom: 'Zone Plan Test PUT',
        nb_tables_total: 10,
      });

    const id = created.body.id;

    const response = await adminAgent
      .put(`/api/v1/zones-plan/${id}`)
      .send({
        festival_id: festivalId,
        zone_tarifaire_id: zoneTarifaireId,
        nom: 'Zone Plan Test PUT Modifiée',
        nb_tables_total: 50,
      });

    expect(response.status).toBe(200);
    expect(response.body.nom).toBe('Zone Plan Test PUT Modifiée');
    expect(response.body.nb_tables_total).toBe(50);
  });

  it('PUT retourne 400 si le nombre de tables dépasse la capacité de la zone tarifaire', async () => {
    const created = await adminAgent
      .post('/api/v1/zones-plan')
      .send({
        festival_id: festivalId,
        zone_tarifaire_id: zoneTarifaireId,
        nom: 'Zone Plan Test PUT Limit',
        nb_tables_total: 10,
      });

    const response = await adminAgent
      .put(`/api/v1/zones-plan/${created.body.id}`)
      .send({
        festival_id: festivalId,
        zone_tarifaire_id: zoneTarifaireId,
        nom: 'Zone Plan Test PUT Limit',
        nb_tables_total: 51,
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toContain('50 tables disponibles');
  });

  it('PUT tient compte des tables affectées aux autres zones de plan', async () => {
    const first = await adminAgent
      .post('/api/v1/zones-plan')
      .send({
        festival_id: festivalId,
        zone_tarifaire_id: zoneTarifaireId,
        nom: 'Zone Plan Test PUT Allocation A',
        nb_tables_total: 30,
      });
    const second = await adminAgent
      .post('/api/v1/zones-plan')
      .send({
        festival_id: festivalId,
        zone_tarifaire_id: zoneTarifaireId,
        nom: 'Zone Plan Test PUT Allocation B',
        nb_tables_total: 10,
      });

    expect(first.status).toBe(201);
    expect(second.status).toBe(201);

    const response = await adminAgent
      .put(`/api/v1/zones-plan/${second.body.id}`)
      .send({
        festival_id: festivalId,
        zone_tarifaire_id: zoneTarifaireId,
        nom: 'Zone Plan Test PUT Allocation B',
        nb_tables_total: 21,
      });

    expect(response.status).toBe(400);
    expect(response.body.message).toContain('20 tables disponibles');
  });


  it('PUT /api/v1/zones-plan/:id retourne 404 si la zone n’existe pas', async () => {
    const response = await adminAgent
      .put('/api/v1/zones-plan/999999')
      .send({
        festival_id: festivalId,
        zone_tarifaire_id: zoneTarifaireId,
        nom: 'Zone Plan Test Inexistante',
        nb_tables_total: 10,
      });

    expect(response.status).toBe(404);
  });


  it('DELETE /api/v1/zones-plan/:id supprime une zone de plan', async () => {
    const created = await adminAgent
      .post('/api/v1/zones-plan')
      .send({
        festival_id: festivalId,
        zone_tarifaire_id: zoneTarifaireId,
        nom: 'Zone Plan Test DELETE',
        nb_tables_total: 10,
      });

    const id = created.body.id;

    const response = await adminAgent
      .delete(`/api/v1/zones-plan/${id}`);

    expect(response.status).toBe(204);

    const getResponse = await request(app)
      .get(`/api/v1/zones-plan/${id}`);

    expect(getResponse.status).toBe(404);
  });


  it('DELETE /api/v1/zones-plan/:id retourne 404 si la zone n’existe pas', async () => {
    const response = await adminAgent
      .delete('/api/v1/zones-plan/999999');

    expect(response.status).toBe(404);
  });

});