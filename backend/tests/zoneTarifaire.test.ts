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


describe('ZoneTarifaire API', () => {

  const adminEmail = 'zt.admin.test@festival.test';
  const orgaEmail = 'zt.orga.test@festival.test';
  const testPassword = 'TestPassword123!';

  let festivalId: number;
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
    WHERE nom = 'Fixture ZoneTarifaire'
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
      'Fixture ZoneTarifaire',
      '2027-05-10',
      '2027-05-12',
      false,
      false
    )
    RETURNING id
  `);

  festivalId = festival.rows[0].id;
});


  afterEach(async () => {
    await pool.query(`
      DELETE FROM zone_tarifaire
      WHERE nom LIKE 'Zone Test%'
    `);
  });


  afterAll(async () => {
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


  it('GET /api/v1/zones-tarifaires retourne 401 sans authentification', async () => {
    const response = await request(app)
      .get('/api/v1/zones-tarifaires');

    expect(response.status).toBe(401);
  });


  it('GET /api/v1/zones-tarifaires retourne 200 pour un membre connecté', async () => {
    const response = await orgaAgent
      .get('/api/v1/zones-tarifaires');

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });


  it('POST /api/v1/zones-tarifaires retourne 401 sans authentification', async () => {
    const response = await request(app)
      .post('/api/v1/zones-tarifaires')
      .send({
        festival_id: festivalId,
        nom: 'Zone Test Non Auth',
        nb_tables_total: 20,
        surface_m2_par_table: 4,
        prix_table_centimes: 5000,
        prix_m2_centimes: 1500,
      });

    expect(response.status).toBe(401);
  });


  it('POST /api/v1/zones-tarifaires retourne 403 si le niveau est inférieur à 5', async () => {
    const response = await orgaAgent
      .post('/api/v1/zones-tarifaires')
      .send({
        festival_id: festivalId,
        nom: 'Zone Test Interdite',
        nb_tables_total: 20,
        surface_m2_par_table: 4,
        prix_table_centimes: 5000,
        prix_m2_centimes: 1500,
      });

    expect(response.status).toBe(403);
  });


  it('POST /api/v1/zones-tarifaires crée une zone tarifaire', async () => {
    const response = await adminAgent
      .post('/api/v1/zones-tarifaires')
      .send({
        festival_id: festivalId,
        nom: 'Zone Test A',
        nb_tables_total: 20,
        surface_m2_par_table: 4,
        prix_table_centimes: 5000,
        prix_m2_centimes: 1500,
      });

    expect(response.status).toBe(201);

    expect(response.body.nom).toBe('Zone Test A');
    expect(response.body.festival_id).toBe(festivalId);
    expect(response.body.nb_tables_total).toBe(20);
    expect(response.body.prix_table_centimes).toBe(5000);
  });


  it('POST avec des données invalides retourne 400', async () => {
    const response = await adminAgent
      .post('/api/v1/zones-tarifaires')
      .send({
        festival_id: festivalId,
        nom: '',
        nb_tables_total: 0,
        surface_m2_par_table: 0,
        prix_table_centimes: -1,
        prix_m2_centimes: -1,
      });

    expect(response.status).toBe(400);
  });


  it('GET /api/v1/zones-tarifaires/:id retourne 401 sans authentification', async () => {
    const response = await request(app)
      .get('/api/v1/zones-tarifaires/1');

    expect(response.status).toBe(401);
  });


  it('GET /api/v1/zones-tarifaires/:id retourne une zone tarifaire pour un membre connecté', async () => {
    const created = await adminAgent
      .post('/api/v1/zones-tarifaires')
      .send({
        festival_id: festivalId,
        nom: 'Zone Test GET',
        nb_tables_total: 15,
        surface_m2_par_table: 4,
        prix_table_centimes: 4000,
        prix_m2_centimes: 1000,
      });

    const id = created.body.id;

    const response = await orgaAgent
      .get(`/api/v1/zones-tarifaires/${id}`);

    expect(response.status).toBe(200);
    expect(response.body.id).toBe(id);
    expect(response.body.nom).toBe('Zone Test GET');
  });


  it('GET /api/v1/zones-tarifaires/:id retourne 404 si la zone n’existe pas', async () => {
    const response = await orgaAgent
      .get('/api/v1/zones-tarifaires/999999');

    expect(response.status).toBe(404);
  });


  it('PUT /api/v1/zones-tarifaires/:id modifie une zone tarifaire', async () => {
    const created = await adminAgent
      .post('/api/v1/zones-tarifaires')
      .send({
        festival_id: festivalId,
        nom: 'Zone Test PUT',
        nb_tables_total: 10,
        surface_m2_par_table: 4,
        prix_table_centimes: 3000,
        prix_m2_centimes: 900,
      });

    const id = created.body.id;

    const response = await adminAgent
      .put(`/api/v1/zones-tarifaires/${id}`)
      .send({
        festival_id: festivalId,
        nom: 'Zone Test PUT Modifiée',
        nb_tables_total: 30,
        surface_m2_par_table: 5,
        prix_table_centimes: 6000,
        prix_m2_centimes: 2000,
      });

    expect(response.status).toBe(200);
    expect(response.body.nom).toBe('Zone Test PUT Modifiée');
    expect(response.body.nb_tables_total).toBe(30);
  });


  it('PUT /api/v1/zones-tarifaires/:id retourne 404 si la zone n’existe pas', async () => {
    const response = await adminAgent
      .put('/api/v1/zones-tarifaires/999999')
      .send({
        festival_id: festivalId,
        nom: 'Zone Test Inexistante',
        nb_tables_total: 10,
        surface_m2_par_table: 4,
        prix_table_centimes: 3000,
        prix_m2_centimes: 1000,
      });

    expect(response.status).toBe(404);
  });


  it('DELETE /api/v1/zones-tarifaires/:id supprime une zone tarifaire', async () => {
    const created = await adminAgent
      .post('/api/v1/zones-tarifaires')
      .send({
        festival_id: festivalId,
        nom: 'Zone Test DELETE',
        nb_tables_total: 10,
        surface_m2_par_table: 4,
        prix_table_centimes: 3000,
        prix_m2_centimes: 1000,
      });

    const id = created.body.id;

    const response = await adminAgent
      .delete(`/api/v1/zones-tarifaires/${id}`);

    expect(response.status).toBe(204);

    const getResponse = await adminAgent
      .get(`/api/v1/zones-tarifaires/${id}`);

    expect(getResponse.status).toBe(404);
  });


  it('DELETE /api/v1/zones-tarifaires/:id retourne 404 si la zone n’existe pas', async () => {
    const response = await adminAgent
      .delete('/api/v1/zones-tarifaires/999999');

    expect(response.status).toBe(404);
  });

});