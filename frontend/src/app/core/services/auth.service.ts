import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, catchError, map, of, tap } from 'rxjs';
import type {
  AuthResponse,
  AuthUser,
  LoginCredentials,
  NiveauRole,
} from '../../shared/models/auth.model';

const AUTH_API_URL = '/api/v1/auth';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly _currentUser = signal<AuthUser | null>(null);

  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = computed(() => this._currentUser() !== null);
  readonly isTreasurer = computed(() => {
    const user = this._currentUser();
    return user !== null && (user.estTresorier || user.niveauRole === 5);
  });

  hasLevel(minLevel: NiveauRole): boolean {
    const user = this._currentUser();
    return user !== null && user.niveauRole >= minLevel;
  }

  initSession(): Observable<void> {
    return this.http.get<AuthResponse>(`${AUTH_API_URL}/me`).pipe(
      tap((res) => this._currentUser.set(res.user)),
      map(() => undefined),
      catchError(() => {
        this._currentUser.set(null);
        return of(undefined);
      }),
    );
  }

  login(credentials: LoginCredentials): Observable<AuthUser> {
    return this.http
      .post<AuthResponse>(`${AUTH_API_URL}/login`, credentials)
      .pipe(
        tap((res) => this._currentUser.set(res.user)),
        map((res) => res.user),
      );
  }

  refresh(): Observable<AuthUser> {
    return this.http.post<AuthResponse>(`${AUTH_API_URL}/refresh`, {}).pipe(
      tap((res) => this._currentUser.set(res.user)),
      map((res) => res.user),
    );
  }

  logout(): Observable<void> {
    return this.http.post<void>(`${AUTH_API_URL}/logout`, {}).pipe(
      tap(() => this._currentUser.set(null)),
      catchError(() => {
        this._currentUser.set(null);
        return of(undefined);
      }),
    );
  }

  clearSession(): void {
    this._currentUser.set(null);
  }
}