import {
  getAllFestivals,
  getFestivalById,
  createFestival,
  updateFestival,
  deleteFestival,
} from '../repositories/festival.repository.js';

import type { FestivalInput } from '../validation/festival.schema.js';

export async function listFestivals() {
  return getAllFestivals();
}

export async function findFestival(id: number) {
  return getFestivalById(id);
}

export async function addFestival(data: FestivalInput) {
  return createFestival(data);
}

export async function editFestival(
  id: number,
  data: FestivalInput,
) {
  return updateFestival(id, data);
}

export async function removeFestival(id: number) {
  return deleteFestival(id);
}