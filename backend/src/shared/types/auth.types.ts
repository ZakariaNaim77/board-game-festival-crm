// 1: Lecture seule, 2: Fiches jeu, 3: Affectation, 4: Admin/Commercial, 5: Super Admin
export type NiveauRole = 1 | 2 | 3 | 4 | 5;

export interface AuthUser {
  id: number;
  email: string;
  niveauRole: NiveauRole;
  estTresorier: boolean;
}

export interface AccessTokenPayload {
  sub: number; // id de l'utilisateur
  niveauRole: NiveauRole;
  estTresorier: boolean;
}

export interface UtilisateurRow {
  id: number;
  email: string;
  mot_de_passe_hash: string;
  niveau_role: NiveauRole;
  est_tresorier: boolean;
  est_actif: boolean;
}

export interface RefreshTokenRow {
  id: number;
  utilisateur_id: number;
  empreinte_hash: string;
  famille: string;
  date_expiration: Date;
  date_utilisation: Date | null;
  date_revocation: Date | null;
}