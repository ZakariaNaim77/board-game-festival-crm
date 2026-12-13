import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  Observable,
  catchError,
  finalize,
  shareReplay,
  switchMap,
  throwError,
} from 'rxjs';
import type { AuthUser } from '../../shared/models/auth.model';
import { AuthService } from '../services/auth.service';

// Verrou partagé : évite d'appeler /refresh plusieurs fois en parallèle
let refreshInProgress$: Observable<AuthUser> | null = null;

const AUTH_SKIP_REFRESH_URLS = [
  '/api/v1/auth/login',
  '/api/v1/auth/refresh',
  '/api/v1/auth/logout',
];

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  const authReq = req.url.startsWith('/api/v1')
    ? req.clone({ withCredentials: true })
    : req;

  return next(authReq).pipe(
    catchError((error: unknown) => {
      const isUnauthorized =
        error instanceof HttpErrorResponse && error.status === 401;
      const shouldSkip = AUTH_SKIP_REFRESH_URLS.some((url) =>
        authReq.url.includes(url),
      );

      if (!isUnauthorized || shouldSkip) {
        return throwError(() => error);
      }

      if (!refreshInProgress$) {
        refreshInProgress$ = authService.refresh().pipe(
          shareReplay(1),
          finalize(() => {
            refreshInProgress$ = null;
          }),
        );
      }

      return refreshInProgress$.pipe(
        switchMap(() => next(authReq)),
        catchError((refreshError) => {
          authService.clearSession();
          // Redirige vers /login uniquement si l'utilisateur n'est pas déjà sur une page publique
          if (router.url !== '/login' && !authReq.url.includes('/api/v1/auth/me')) {
            void router.navigate(['/login']);
          }
          return throwError(() => refreshError);
        }),
      );
    }),
  );
};