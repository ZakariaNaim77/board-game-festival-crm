export interface ZonePlan {
  readonly id: number;
  festival_id: number;
  zone_tarifaire_id?: number;
  nom: string;
  nb_tables_total: number;
}

export interface ZonePlanDraft {
  festival_id: number;
  zone_tarifaire_id: number;
  nom: string;
  nb_tables_total: number;
}

export type ZonePlanFormModel =
  ZonePlanDraft;

export type ZonePlanUpdate =
  Partial<ZonePlanDraft> & {
    readonly id: number;
  };

export function toZonePlanDraft(
  value: ZonePlanFormModel
): ZonePlanDraft {

  const nom = value.nom.trim();

  if (!nom) {
    throw new Error(
      'Le nom de la zone de plan est obligatoire.'
    );
  }

  if (value.festival_id <= 0) {
    throw new Error(
      'Le festival est invalide.'
    );
  }

  if (value.zone_tarifaire_id <= 0) {
    throw new Error(
      'La zone tarifaire est obligatoire.'
    );
  }

  if (value.nb_tables_total < 0) {
    throw new Error(
      'Le nombre de tables ne peut pas être négatif.'
    );
  }else if (value.nb_tables_total === 0) {
    throw new Error(
      'Le nombre de tables doit être supérieur à 0.'
    );
  }

  return {
    festival_id: Number(value.festival_id),
    zone_tarifaire_id: Number(value.zone_tarifaire_id),
    nom,
    nb_tables_total: Number(value.nb_tables_total)
  };
}

export function zonePlanToForm(
  zone: ZonePlan
): ZonePlanFormModel {

  return {
    festival_id: Number(zone.festival_id),
    zone_tarifaire_id: Number(zone.zone_tarifaire_id ?? 0),
    nom: zone.nom,
    nb_tables_total: Number(zone.nb_tables_total)
  };
}

export function emptyZonePlanForm(
  festivalId: number
): ZonePlanFormModel {

  return {
    festival_id: festivalId,
    zone_tarifaire_id: 0,
    nom: '',
    nb_tables_total: 0
  };
}