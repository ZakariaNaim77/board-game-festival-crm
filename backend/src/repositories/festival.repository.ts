import { pool } from '../db/connection.js';
import type { FestivalInput } from '../validation/festival.schema.js';

export async function getAllFestivals() {
  const result = await pool.query(`
    SELECT
      id,
      nom,
      date_debut,
      date_fin,
      est_courant,
      est_publie
    FROM festival
    ORDER BY date_debut DESC
  `);

  return result.rows;
}

export async function getFestivalById(id: number) {
  const result = await pool.query(
    `
    SELECT
      id,
      nom,
      date_debut,
      date_fin,
      est_courant,
      est_publie
    FROM festival
    WHERE id = $1
    `,
    [id],
  );

  return result.rows[0];
}

export async function createFestival(data: FestivalInput) {
  const result = await pool.query(
    `
    INSERT INTO festival (
      nom,
      date_debut,
      date_fin,
      est_courant,
      est_publie
    )
    VALUES ($1, $2, $3, $4, $5)
    RETURNING *
    `,
    [
      data.nom,
      data.date_debut,
      data.date_fin,
      data.est_courant ?? false,
      data.est_publie ?? false,
    ],
  );

  return result.rows[0];
}

export async function updateFestival(
  id: number,
  data: FestivalInput,
) {
  const result = await pool.query(
    `
    UPDATE festival
    SET
      nom = $1,
      date_debut = $2,
      date_fin = $3,
      est_courant = $4,
      est_publie = $5
    WHERE id = $6
    RETURNING *
    `,
    [
      data.nom,
      data.date_debut,
      data.date_fin,
      data.est_courant ?? false,
      data.est_publie ?? false,
      id,
    ],
  );

  return result.rows[0];
}

export async function deleteFestival(id: number) {
  const result = await pool.query(
    `
    DELETE FROM festival
    WHERE id = $1
    RETURNING *
    `,
    [id],
  );

  return result.rows[0];
}