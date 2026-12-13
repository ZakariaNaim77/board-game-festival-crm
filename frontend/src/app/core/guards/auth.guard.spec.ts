import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterStateSnapshot,
  UrlTree,
  provideRouter,
} from '@angular/router';
import type { AuthUser } from '../../shared/models/auth.model';
import { AuthService } from '../services/auth.service';
import {
  authGuard,
  guestGuard,
  roleGuard,
  treasurerGuard,
} from './auth.guard';

describe('Auth Guards', () => {
  let authService: AuthService;
  let router: Router;
  let httpMock: HttpTestingController;

  const route = {} as ActivatedRouteSnapshot;
  const state = {} as RouterStateSnapshot;

  function setUser(user: AuthUser): void {
    authService.initSession().subscribe();
    httpMock.expectOne('/api/v1/auth/me').flush({ user });
  }

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    authService = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('guestGuard autorise l accès si non authentifié', () => {
    const result = TestBed.runInInjectionContext(() => guestGuard(route, state));
    expect(result).toBe(true);
  });

  it('guestGuard redirige vers / si déjà authentifié', () => {
    setUser({
      id: 7,
      email: 'admin@festival.test',
      niveauRole: 5,
      estTresorier: false,
    });

    const result = TestBed.runInInjectionContext(() => guestGuard(route, state));
    expect(result instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(result as UrlTree)).toBe('/');
  });

  it('authGuard redirige vers /login si non authentifié', () => {
    const result = TestBed.runInInjectionContext(() => authGuard(route, state));

    expect(result instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(result as UrlTree)).toBe('/login');
  });

  it('authGuard autorise l accès si authentifié', () => {
    setUser({
      id: 1,
      email: 'orga@festival.test',
      niveauRole: 2,
      estTresorier: false,
    });

    const result = TestBed.runInInjectionContext(() => authGuard(route, state));
    expect(result).toBe(true);
  });

  it('roleGuard redirige vers /login si non authentifié', () => {
    const guard = roleGuard(4);
    const result = TestBed.runInInjectionContext(() => guard(route, state));

    expect(router.serializeUrl(result as UrlTree)).toBe('/login');
  });

  it('roleGuard redirige vers / si le niveau est insuffisant', () => {
    setUser({
      id: 2,
      email: 'orga@festival.test',
      niveauRole: 2,
      estTresorier: false,
    });

    const guard = roleGuard(4);
    const result = TestBed.runInInjectionContext(() => guard(route, state));

    expect(router.serializeUrl(result as UrlTree)).toBe('/');
  });

  it('roleGuard autorise l accès si le niveau est suffisant', () => {
    setUser({
      id: 3,
      email: 'admin@festival.test',
      niveauRole: 4,
      estTresorier: false,
    });

    const guard = roleGuard(4);
    const result = TestBed.runInInjectionContext(() => guard(route, state));

    expect(result).toBe(true);
  });

  it('treasurerGuard redirige vers / si non trésorier et niveau inférieur à 5', () => {
    setUser({
      id: 4,
      email: 'orga@festival.test',
      niveauRole: 4,
      estTresorier: false,
    });

    const result = TestBed.runInInjectionContext(() => treasurerGuard(route, state));
    expect(router.serializeUrl(result as UrlTree)).toBe('/');
  });

  it('treasurerGuard autorise un trésorier ou un niveau 5', () => {
    setUser({
      id: 5,
      email: 'tresorier@festival.test',
      niveauRole: 2,
      estTresorier: true,
    });

    const resultTreasurer = TestBed.runInInjectionContext(() =>
      treasurerGuard(route, state),
    );
    expect(resultTreasurer).toBe(true);

    setUser({
      id: 6,
      email: 'superadmin@festival.test',
      niveauRole: 5,
      estTresorier: false,
    });

    const resultSuperAdmin = TestBed.runInInjectionContext(() =>
      treasurerGuard(route, state),
    );
    expect(resultSuperAdmin).toBe(true);
  });
});