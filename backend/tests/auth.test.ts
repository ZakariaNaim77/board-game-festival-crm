import 'dotenv/config';
import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
} from 'vitest';
import request from 'supertest';
import { app } from '../src/app.js';
import { pool } from '../src/db/connection.js';
import { runMigrations } from '../src/db/migrate.js';
import { hashPassword } from '../src/shared/utils/crypto.utils.js';

function extractCookies(header: string | string[] | undefined): string[] {
  if (!header) {
    return [];
  }
  return Array.isArray(header) ? header : [header];
}

describe('Auth API', () => {
  const testEmail = 'auth.test@festival.test';
  const testPassword = 'TestPassword123!';

  beforeAll(async () => {
    await runMigrations();

    await pool.query(
      'DELETE FROM utilisateur WHERE email = $1',
      [testEmail],
    );

    const passwordHash = await hashPassword(testPassword);

    await pool.query(
      `INSERT INTO utilisateur (email, mot_de_passe_hash, niveau_role, est_tresorier, est_actif)
       VALUES ($1, $2, 5, TRUE, TRUE)`,
      [testEmail, passwordHash],
    );
  });

  afterAll(async () => {
    await pool.query(
      'DELETE FROM utilisateur WHERE email = $1',
      [testEmail],
    );

    await pool.end();
  });

  it('GET /api/v1/auth/me retourne 401 sans cookie', async () => {
    const response = await request(app).get('/api/v1/auth/me');

    expect(response.status).toBe(401);
    expect(response.body.code).toBe('NON_AUTHENTIFIE');
  });

  it('POST /api/v1/auth/login avec des donnees invalides retourne 400', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: 'email-invalide',
        motDePasse: '',
      });

    expect(response.status).toBe(400);
  });

  it('POST /api/v1/auth/login avec un mauvais mot de passe retourne 401', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: testEmail,
        motDePasse: 'MauvaisMotDePasse123!',
      });

    expect(response.status).toBe(401);
    expect(response.body.code).toBe('IDENTIFIANTS_INVALIDES');
  });

  it('POST /api/v1/auth/login connecte l utilisateur et pose les cookies HttpOnly', async () => {
    const response = await request(app)
      .post('/api/v1/auth/login')
      .send({
        email: testEmail,
        motDePasse: testPassword,
      });

    expect(response.status).toBe(200);
    expect(response.body.user.email).toBe(testEmail);
    expect(response.body.user.niveauRole).toBe(5);
    expect(response.body.user.estTresorier).toBe(true);
    expect(response.body.user.motDePasseHash).toBeUndefined();

    const cookies = extractCookies(response.headers['set-cookie']);
    expect(cookies.some((c) => c.startsWith('access_token=') && c.includes('HttpOnly'))).toBe(true);
    expect(cookies.some((c) => c.startsWith('refresh_token=') && c.includes('HttpOnly'))).toBe(true);
  });

  it('GET /api/v1/auth/me retourne l utilisateur connecte', async () => {
    const agent = request.agent(app);

    await agent
      .post('/api/v1/auth/login')
      .send({
        email: testEmail,
        motDePasse: testPassword,
      });

    const response = await agent.get('/api/v1/auth/me');

    expect(response.status).toBe(200);
    expect(response.body.user.email).toBe(testEmail);
  });

  it('POST /api/v1/auth/refresh retourne 401 sans cookie', async () => {
    const response = await request(app).post('/api/v1/auth/refresh');

    expect(response.status).toBe(401);
    expect(response.body.code).toBe('SESSION_INVALIDE');
  });

  it('POST /api/v1/auth/refresh renouvelle la session et rejette l ancien refresh token', async () => {
    const agent = request.agent(app);

    const loginRes = await agent
      .post('/api/v1/auth/login')
      .send({
        email: testEmail,
        motDePasse: testPassword,
      });

    const initialCookies = extractCookies(loginRes.headers['set-cookie']);

    const refreshRes = await agent.post('/api/v1/auth/refresh');
    expect(refreshRes.status).toBe(200);
    expect(refreshRes.body.user.email).toBe(testEmail);

    const reuseRes = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', initialCookies);

    expect(reuseRes.status).toBe(401);
  });

  it('POST /api/v1/auth/logout deconnecte et invalide la session', async () => {
    const agent = request.agent(app);

    const loginRes = await agent
      .post('/api/v1/auth/login')
      .send({
        email: testEmail,
        motDePasse: testPassword,
      });

    const cookiesBeforeLogout = extractCookies(loginRes.headers['set-cookie']);

    const logoutRes = await agent.post('/api/v1/auth/logout');
    expect(logoutRes.status).toBe(200);
    expect(logoutRes.body.message).toBe('Déconnexion réussie.');

    const meAfterLogout = await agent.get('/api/v1/auth/me');
    expect(meAfterLogout.status).toBe(401);

    const refreshAfterLogout = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', cookiesBeforeLogout);
    expect(refreshAfterLogout.status).toBe(401);
  });
});