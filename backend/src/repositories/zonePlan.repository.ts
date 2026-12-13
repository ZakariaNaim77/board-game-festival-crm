import { pool } from '../db/connection.js';
import type { ZonePlanInput } from '../validation/zonePlan.schema.js';


export async function getAllZonesPlan() {
  const result = await pool.query(`
    SELECT
      id,
      festival_id,
      zone_tarifaire_id,
      nom,
      nb_tables_total
    FROM zone_plan
    ORDER BY id
  `);

  return result.rows;
}


export async function getZonePlanById(id: number) {
  const result = await pool.query(
    `
    SELECT
      id,
      festival_id,
      zone_tarifaire_id,
      nom,
      nb_tables_total
    FROM zone_plan
    WHERE id = $1
    `,
    [id]
  );

  return result.rows[0];
}

export async function getAllocatedZonePlanTables(
  zoneTarifaireId: number,
  excludedZonePlanId?: number
) {
  const result = await pool.query(
    `
    SELECT COALESCE(SUM(nb_tables_total), 0) AS nb_tables_total
    FROM zone_plan
    WHERE zone_tarifaire_id = $1
      AND ($2::integer IS NULL OR id <> $2)
    `,
    [zoneTarifaireId, excludedZonePlanId ?? null]
  );

  return Number(result.rows[0].nb_tables_total);
}


export async function createZonePlan(data: ZonePlanInput) {
  const result = await pool.query(
    `
    INSERT INTO zone_plan (
      festival_id,
      zone_tarifaire_id,
      nom,
      nb_tables_total
    )
    VALUES ($1, $2, $3, $4)
    RETURNING *
    `,
    [
      data.festival_id,
      data.zone_tarifaire_id,
      data.nom,
      data.nb_tables_total,
    ]
  );

  return result.rows[0];
}


export async function updateZonePlan(
  id: number,
  data: ZonePlanInput
) {
  const result = await pool.query(
    `
    UPDATE zone_plan
    SET
      festival_id = $1,
      zone_tarifaire_id = $2,
      nom = $3,
      nb_tables_total = $4
    WHERE id = $5
    RETURNING *
    `,
    [
      data.festival_id,
      data.zone_tarifaire_id,
      data.nom,
      data.nb_tables_total,
      id,
    ]
  );

  return result.rows[0];
}


export async function deleteZonePlan(id: number) {
  const result = await pool.query(
    `
    DELETE FROM zone_plan
    WHERE id = $1
    RETURNING *
    `,
    [id]
  );

  return result.rows[0];
}