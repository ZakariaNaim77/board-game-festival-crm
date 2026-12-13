import {
  getAllZonesPlan,
  getZonePlanById,
  getAllocatedZonePlanTables,
  createZonePlan,
  updateZonePlan,
  deleteZonePlan,
} from '../repositories/zonePlan.repository.js';
import { getZoneTarifaireById } from '../repositories/zoneTarifaire.repository.js';

import type { ZonePlanInput } from '../validation/zonePlan.schema.js';

interface ZonePlanRecord {
  id: number;
  festival_id: number;
  zone_tarifaire_id: number;
  nom: string;
  nb_tables_total: number;
}

function toPublicZonePlan(zone: ZonePlanRecord) {
  return {
    id: zone.id,
    festival_id: zone.festival_id,
    nom: zone.nom,
    nb_tables_total: zone.nb_tables_total,
  };
}

function toAuthenticatedZonePlan(zone: ZonePlanRecord) {
  return {
    id: zone.id,
    festival_id: zone.festival_id,
    zone_tarifaire_id: zone.zone_tarifaire_id,
    nom: zone.nom,
    nb_tables_total: zone.nb_tables_total,
  };
}

export class ZonePlanTableLimitError extends Error {
  constructor(availableTables: number) {
    super(
      `Le nombre de tables ne peut pas dépasser les ${availableTables} tables disponibles dans la zone tarifaire`
    );
    this.name = 'ZonePlanTableLimitError';
  }
}

async function validateTableLimit(
  data: ZonePlanInput,
  excludedZonePlanId?: number
) {
  const zoneTarifaire = await getZoneTarifaireById(data.zone_tarifaire_id);
  if (!zoneTarifaire) {
    return;
  }

  const allocatedTables = await getAllocatedZonePlanTables(
    data.zone_tarifaire_id,
    excludedZonePlanId
  );
  const availableTables = Math.max(
    0,
    zoneTarifaire.nb_tables_total - allocatedTables
  );

  if (data.nb_tables_total > availableTables) {
    throw new ZonePlanTableLimitError(availableTables);
  }
}

export async function listZonesPlan(isAuthenticated: boolean) {
  const zones = await getAllZonesPlan();
  return zones.map(
    isAuthenticated ? toAuthenticatedZonePlan : toPublicZonePlan
  );
}


export async function findZonePlan(id: number, isAuthenticated: boolean) {
  const zone = await getZonePlanById(id);

  if (!zone) {
    return null;
  }

  return isAuthenticated
    ? toAuthenticatedZonePlan(zone)
    : toPublicZonePlan(zone);
}


export async function addZonePlan(data: ZonePlanInput) {
  await validateTableLimit(data);
  return createZonePlan(data);
}


export async function editZonePlan(
  id: number,
  data: ZonePlanInput
) {
  await validateTableLimit(data, id);
  return updateZonePlan(id, data);
}


export async function removeZonePlan(id: number) {
  return deleteZonePlan(id);
}