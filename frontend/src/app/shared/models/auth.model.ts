export type NiveauRole = 1 | 2 | 3 | 4 | 5;

export interface AuthUser {
  id: number;
  email: string;
  niveauRole: NiveauRole;
  estTresorier: boolean;
}

export interface LoginCredentials {
  email: string;
  motDePasse: string;
}

export interface AuthResponse {
  user: AuthUser;
}