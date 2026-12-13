import type { Pool, PoolClient } from 'pg';
import { pool } from '../db/connection.js';
import type {
  RefreshTokenRow,
  UtilisateurRow,
} from '../shared/types/auth.types.js';

type DbClient = Pool | PoolClient;

export async function findUserByEmail(
  email: string,
  db: DbClient = pool,
): Promise<UtilisateurRow | null> {
  const result = await db.query<UtilisateurRow>(
    `SELECT id, email, mot_de_passe_hash, niveau_role, est_tresorier, est_actif
     FROM utilisateur
     WHERE LOWER(email) = LOWER($1)`,
    [email],
  );
  return result.rows[0] ?? null;
}

export async function findUserById(
  id: number,
  db: DbClient = pool,
): Promise<UtilisateurRow | null> {
  const result = await db.query<UtilisateurRow>(
    `SELECT id, email, mot_de_passe_hash, niveau_role, est_tresorier, est_actif
     FROM utilisateur
     WHERE id = $1`,
    [id],
  );
  return result.rows[0] ?? null;
}

export async function createRefreshToken(
  params: {
    utilisateurId: number;
    empreinteHash: string;
    famille: string;
    dateExpiration: Date;
  },
  db: DbClient = pool,
): Promise<void> {
  await db.query(
    `INSERT INTO refresh_token (utilisateur_id, empreinte_hash, famille, date_expiration)
     VALUES ($1, $2, $3, $4)`,
    [
      params.utilisateurId,
      params.empreinteHash,
      params.famille,
      params.dateExpiration,
    ],
  );
}

export async function findRefreshTokenByHash(
  empreinteHash: string,
  db: DbClient = pool,
): Promise<RefreshTokenRow | null> {
  const result = await db.query<RefreshTokenRow>(
    `SELECT id, utilisateur_id, empreinte_hash, famille, date_expiration, date_utilisation, date_revocation
     FROM refresh_token
     WHERE empreinte_hash = $1`,
    [empreinteHash],
  );
  return result.rows[0] ?? null;
}

export async function findRefreshTokenByHashForUpdate(
  empreinteHash: string,
  client: PoolClient,
): Promise<RefreshTokenRow | null> {
  const result = await client.query<RefreshTokenRow>(
    `SELECT id, utilisateur_id, empreinte_hash, famille, date_expiration, date_utilisation, date_revocation
     FROM refresh_token
     WHERE empreinte_hash = $1
     FOR UPDATE`,
    [empreinteHash],
  );
  return result.rows[0] ?? null;
}

export async function markRefreshTokenUsed(
  id: number,
  db: DbClient = pool,
): Promise<void> {
  await db.query(
    `UPDATE refresh_token
     SET date_utilisation = NOW()
     WHERE id = $1`,
    [id],
  );
}

export async function revokeTokenFamily(
  famille: string,
  db: DbClient = pool,
): Promise<void> {
  await db.query(
    `UPDATE refresh_token
     SET date_revocation = NOW()
     WHERE famille = $1 AND date_revocation IS NULL`,
    [famille],
  );
}

export async function revokeAllUserRefreshTokens(
  utilisateurId: number,
  db: DbClient = pool,
): Promise<void> {
  await db.query(
    `UPDATE refresh_token
     SET date_revocation = NOW()
     WHERE utilisateur_id = $1 AND date_revocation IS NULL`,
    [utilisateurId],
  );
}