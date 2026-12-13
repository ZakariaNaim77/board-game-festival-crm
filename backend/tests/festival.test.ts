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


describe('Festival API', () => {

  const adminEmail = 'festival.admin.test@festival.test';
  const orgaEmail = 'festival.orga.test@festival.test';
  const testPassword = 'TestPassword123!';

  let adminAgent: ReturnType<typeof request.agent>;
  let orgaAgent: ReturnType<typeof request.agent>;

  // Avant de lancer les tests, on crée le schéma de la base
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
  });


  // Après chaque test, on supprime les festivals créés par les tests
  afterEach(async () => {
    await pool.query(`
      DELETE FROM festival
      WHERE nom LIKE 'Festival Test%'
    `);
  });


  // À la fin des tests, on ferme la connexion PostgreSQL
  afterAll(async () => {
    await pool.query(
      'DELETE FROM utilisateur WHERE email IN ($1, $2)',
      [adminEmail, orgaEmail],
    );
    await pool.end();
  });


  it('GET /api/v1/festivals retourne 200', async () => {
    const response = await request(app)
      .get('/api/v1/festivals');

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });


  it('POST /api/v1/festivals retourne 401 sans authentification', async () => {
    const response = await request(app)
      .post('/api/v1/festivals')
      .send({
        nom: 'Festival Test Non Auth',
        date_debut: '2027-05-10',
        date_fin: '2027-05-12',
        est_courant: false,
        est_publie: false,
      });

    expect(response.status).toBe(401);
  });


  it('POST /api/v1/festivals retourne 403 si le niveau est inférieur à 5', async () => {
    const response = await orgaAgent
      .post('/api/v1/festivals')
      .send({
        nom: 'Festival Test Interdit',
        date_debut: '2027-05-10',
        date_fin: '2027-05-12',
        est_courant: false,
        est_publie: false,
      });

    expect(response.status).toBe(403);
  });


  it('POST /api/v1/festivals crée un festival', async () => {
    const response = await adminAgent
      .post('/api/v1/festivals')
      .send({
        nom: 'Festival Test',
        date_debut: '2027-05-10',
        date_fin: '2027-05-12',
        est_courant: false,
        est_publie: false,
      });

    expect(response.status).toBe(201);

    expect(response.body.nom).toBe('Festival Test');
    expect(response.body.est_courant).toBe(false);
    expect(response.body.est_publie).toBe(false);
  });


  it('POST avec des données invalides retourne 400', async () => {
    const response = await adminAgent
      .post('/api/v1/festivals')
      .send({
        nom: '',
      });

    expect(response.status).toBe(400);
  });

    it('GET /api/v1/festivals/:id retourne un festival', async () => {
    const created = await adminAgent
        .post('/api/v1/festivals')
        .send({
        nom: 'Festival Test GET',
        date_debut: '2027-06-01',
        date_fin: '2027-06-03',
        est_courant: false,
        est_publie: false,
        });

    const id = created.body.id;

    const response = await request(app)
        .get(`/api/v1/festivals/${id}`);

    expect(response.status).toBe(200);
    expect(response.body.id).toBe(id);
    expect(response.body.nom).toBe('Festival Test GET');
    });


    it('GET /api/v1/festivals/:id retourne 404 si le festival n’existe pas', async () => {
    const response = await request(app)
        .get('/api/v1/festivals/999999');

    expect(response.status).toBe(404);
    });


    it('PUT /api/v1/festivals/:id modifie un festival', async () => {
    const created = await adminAgent
        .post('/api/v1/festivals')
        .send({
        nom: 'Festival Test PUT',
        date_debut: '2027-07-01',
        date_fin: '2027-07-03',
        est_courant: false,
        est_publie: false,
        });

    const id = created.body.id;

    const response = await adminAgent
        .put(`/api/v1/festivals/${id}`)
        .send({
        nom: 'Festival Test PUT Modifié',
        date_debut: '2027-07-10',
        date_fin: '2027-07-12',
        est_courant: false,
        est_publie: true,
        });

    expect(response.status).toBe(200);
    expect(response.body.nom).toBe('Festival Test PUT Modifié');
    expect(response.body.est_publie).toBe(true);
    });


    it('PUT /api/v1/festivals/:id retourne 404 si le festival n’existe pas', async () => {
    const response = await adminAgent
        .put('/api/v1/festivals/999999')
        .send({
        nom: 'Festival Test Inexistant',
        date_debut: '2027-08-01',
        date_fin: '2027-08-03',
        est_courant: false,
        est_publie: false,
        });

    expect(response.status).toBe(404);
    });


    it('PUT avec des données invalides retourne 400', async () => {
    const created = await adminAgent
        .post('/api/v1/festivals')
        .send({
        nom: 'Festival Test PUT Invalid',
        date_debut: '2027-09-01',
        date_fin: '2027-09-03',
        est_courant: false,
        est_publie: false,
        });

    const id = created.body.id;

    const response = await adminAgent
        .put(`/api/v1/festivals/${id}`)
        .send({
        nom: '',
        });

    expect(response.status).toBe(400);
    });


    it('DELETE /api/v1/festivals/:id supprime un festival', async () => {
    const created = await adminAgent
        .post('/api/v1/festivals')
        .send({
        nom: 'Festival Test DELETE',
        date_debut: '2027-10-01',
        date_fin: '2027-10-03',
        est_courant: false,
        est_publie: false,
        });

    const id = created.body.id;

    const response = await adminAgent
        .delete(`/api/v1/festivals/${id}`);

    expect(response.status).toBe(204);

    const getResponse = await request(app)
        .get(`/api/v1/festivals/${id}`);

    expect(getResponse.status).toBe(404);
    });


    it('DELETE /api/v1/festivals/:id retourne 404 si le festival n’existe pas', async () => {
    const response = await adminAgent
        .delete('/api/v1/festivals/999999');

    expect(response.status).toBe(404);
    });

});