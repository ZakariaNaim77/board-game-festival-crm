export interface ZoneTarifaire {
  readonly id: number;
  festival_id: number;
  nom: string;
  nb_tables_total: number;
  surface_m2_par_table: number;
  prix_table_centimes: number;
  prix_m2_centimes: number;
}

export type ZoneTarifaireDraft =
  Omit<ZoneTarifaire, 'id'>;

export type ZoneTarifaireFormModel =
  ZoneTarifaireDraft;

export type ZoneTarifaireUpdate =
  Partial<ZoneTarifaireDraft> & {
    readonly id: number;
  };

export function toZoneTarifaireDraft(
  value: ZoneTarifaireFormModel
): ZoneTarifaireDraft {

  const nom = value.nom.trim();

  if (!nom) {
    throw new Error(
      'Le nom de la zone tarifaire est obligatoire.'
    );
  }

  if (value.festival_id <= 0) {
    throw new Error(
      'Le festival est invalide.'
    );
  }

  if (value.nb_tables_total <= 0) {
    throw new Error(
      'Le nombre de tables doit être supérieur à 0.'
    );
  }

  if (value.surface_m2_par_table <= 0) {
    throw new Error(
      'La surface par table doit être supérieure à 0.'
    );
  }

  if (
    value.prix_table_centimes < 0 ||
    value.prix_m2_centimes < 0
  ) {
    throw new Error(
      'Les prix ne peuvent pas être négatifs.'
    );
  }

  return {
    festival_id: Number(value.festival_id),
    nom,
    nb_tables_total: Number(value.nb_tables_total),
    surface_m2_par_table: Number(value.surface_m2_par_table),
    prix_table_centimes: Number(value.prix_table_centimes),
    prix_m2_centimes: Number(value.prix_m2_centimes)
  };
}

export function zoneTarifaireToForm(
  zone: ZoneTarifaire
): ZoneTarifaireFormModel {

  return {
    festival_id: Number(zone.festival_id),
    nom: zone.nom,
    nb_tables_total: Number(zone.nb_tables_total),
    surface_m2_par_table: Number(zone.surface_m2_par_table),
    prix_table_centimes: Number(zone.prix_table_centimes),
    prix_m2_centimes: Number(zone.prix_m2_centimes)
  };
}

export function emptyZoneTarifaireForm(
  festivalId: number
): ZoneTarifaireFormModel {

  return {
    festival_id: festivalId,
    nom: '',
    nb_tables_total: 1,
    surface_m2_par_table: 4,
    prix_table_centimes: 0,
    prix_m2_centimes: 0
  };
}