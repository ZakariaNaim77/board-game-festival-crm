import { pool } from '../db/connection.js';
import type { ZoneTarifaireInput } from '../validation/zoneTarifaire.schema.js';


export async function getAllZonesTarifaires() {
  const result = await pool.query(`
    SELECT
      id,
      festival_id,
      nom,
      nb_tables_total,
      surface_m2_par_table,
      prix_table_centimes,
      prix_m2_centimes
    FROM zone_tarifaire
    ORDER BY id
  `);

  return result.rows;
}


export async function getZoneTarifaireById(id: number) {
  const result = await pool.query(
    `
    SELECT
      id,
      festival_id,
      nom,
      nb_tables_total,
      surface_m2_par_table,
      prix_table_centimes,
      prix_m2_centimes
    FROM zone_tarifaire
    WHERE id = $1
    `,
    [id]
  );

  return result.rows[0];
}


export async function createZoneTarifaire(data: ZoneTarifaireInput) {
  const result = await pool.query(
    `
    INSERT INTO zone_tarifaire (
      festival_id,
      nom,
      nb_tables_total,
      surface_m2_par_table,
      prix_table_centimes,
      prix_m2_centimes
    )
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *
    `,
    [
      data.festival_id,
      data.nom,
      data.nb_tables_total,
      data.surface_m2_par_table,
      data.prix_table_centimes,
      data.prix_m2_centimes,
    ]
  );

  return result.rows[0];
}


export async function updateZoneTarifaire(
  id: number,
  data: ZoneTarifaireInput
) {
  const result = await pool.query(
    `
    UPDATE zone_tarifaire
    SET
      festival_id = $1,
      nom = $2,
      nb_tables_total = $3,
      surface_m2_par_table = $4,
      prix_table_centimes = $5,
      prix_m2_centimes = $6
    WHERE id = $7
    RETURNING *
    `,
    [
      data.festival_id,
      data.nom,
      data.nb_tables_total,
      data.surface_m2_par_table,
      data.prix_table_centimes,
      data.prix_m2_centimes,
      id,
    ]
  );

  return result.rows[0];
}


export async function deleteZoneTarifaire(id: number) {
  const result = await pool.query(
    `
    DELETE FROM zone_tarifaire
    WHERE id = $1
    RETURNING *
    `,
    [id]
  );

  return result.rows[0];
}