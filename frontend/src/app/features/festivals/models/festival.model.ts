import type { ZonePlan } from './zone-plan.model';
import type { ZoneTarifaire } from './zone-tarifaire.model';

export interface Festival {
  readonly id: number;

  nom: string;
  date_debut: string;
  date_fin: string;

  est_courant: boolean;
  est_publie: boolean;
}


/**
 * Données nécessaires pour créer un festival.
 * L'id est généré par PostgreSQL.
 */
export type FestivalDraft =
  Omit<Festival, 'id'>;


/**
 * Modèle utilisé par le formulaire Angular.
 *
 * Pour le moment il correspond au Draft,
 * car tous les champs peuvent être représentés
 * directement dans le formulaire.
 */
export type FestivalFormModel =
  FestivalDraft;


/**
 * Représente une modification partielle éventuelle.
 */
export type FestivalUpdate =
  Partial<FestivalDraft> & {
    readonly id: number;
  };


/**
 * Convertit les valeurs du formulaire
 * vers les données envoyées au backend.
 */
export function toFestivalDraft(
  value: FestivalFormModel
): FestivalDraft {

  const nom = value.nom.trim();


  if (!nom) {
    throw new Error(
      'Le nom du festival est obligatoire.'
    );
  }


  if (
    !value.date_debut ||
    !value.date_fin
  ) {
    throw new Error(
      'Les dates du festival sont obligatoires.'
    );
  }


  if (
    value.date_fin < value.date_debut
  ) {
    throw new Error(
      'La date de fin doit être postérieure ou égale à la date de début.'
    );
  }


  return {
    nom,

    date_debut:
      value.date_debut,

    date_fin:
      value.date_fin,

    est_courant:
      value.est_courant,

    est_publie:
      value.est_publie,
  };
}


/**
 * Transforme un Festival existant
 * en modèle utilisable dans le formulaire.
 *
 * Utilisé lors d'une modification.
 */
export function festivalToForm(
  festival: Festival
): FestivalFormModel {

  return {
    nom:
      festival.nom,

    date_debut:
      toDateInputValue(festival.date_debut),

    date_fin:
      toDateInputValue(festival.date_fin),

    est_courant:
      festival.est_courant,

    est_publie:
      festival.est_publie,
  };
}

function toDateInputValue(value: string): string {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return value;
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function formatFestivalDate(value: string): string {
  const date = toDateInputValue(value);

  if (!date) {
    return '';
  }

  const [year, month, day] = date.split('-');
  return `${day}/${month}/${year}`;
}

export function getAvailableTablesForFestival(
  festivalId: number,
  zoneTarifaires: readonly ZoneTarifaire[],
  zonePlans: readonly ZonePlan[]
): number {
  return zoneTarifaires
    .filter(zone => zone.festival_id === festivalId)
    .reduce((availableTables, zoneTarifaire) => {
      const allocatedTables = zonePlans
        .filter(plan => plan.zone_tarifaire_id === zoneTarifaire.id)
        .reduce(
          (total, plan) => total + plan.nb_tables_total,
          0
        );

      return availableTables + Math.max(
        0,
        zoneTarifaire.nb_tables_total - allocatedTables
      );
    }, 0);
}


/**
 * Valeurs initiales pour le formulaire
 * de création d'un festival.
 */
export function emptyFestivalForm():
  FestivalFormModel {

  return {
    nom: '',

    date_debut: '',
    date_fin: '',

    est_courant: false,
    est_publie: false,
  };
}