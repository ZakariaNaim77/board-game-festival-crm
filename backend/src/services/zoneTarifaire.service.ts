import {
  getAllZonesTarifaires,
  getZoneTarifaireById,
  createZoneTarifaire,
  updateZoneTarifaire,
  deleteZoneTarifaire,
} from '../repositories/zoneTarifaire.repository.js';

import type { ZoneTarifaireInput } from '../validation/zoneTarifaire.schema.js';


export async function listZonesTarifaires() {
  return getAllZonesTarifaires();
}


export async function findZoneTarifaire(id: number) {
  return getZoneTarifaireById(id);
}


export async function addZoneTarifaire(data: ZoneTarifaireInput) {
  return createZoneTarifaire(data);
}


export async function editZoneTarifaire(
  id: number,
  data: ZoneTarifaireInput
) {
  return updateZoneTarifaire(id, data);
}


export async function removeZoneTarifaire(id: number) {
  return deleteZoneTarifaire(id);
}