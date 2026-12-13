import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import type { AuthUser } from '../../shared/models/auth.model';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  const superAdmin: AuthUser = {
    id: 1,
    email: 'admin@festival.test',
    niveauRole: 5,
    estTresorier: false,
  };

  const treasurerUser: AuthUser = {
    id: 2,
    email: 'tresorier@festival.test',
    niveauRole: 2,
    estTresorier: true,
  };

  const standardUser: AuthUser = {
    id: 3,
    email: 'orga@festival.test',
    niveauRole: 3,
    estTresorier: false,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [AuthService, provideHttpClient(), provideHttpClientTesting()],
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('doit créer le service avec une session vide', () => {
    expect(service).toBeTruthy();
    expect(service.currentUser()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);
    expect(service.isTreasurer()).toBe(false);
    expect(service.hasLevel(1)).toBe(false);
  });

  it('login doit connecter l utilisateur et mettre à jour les signaux', () => {
    let result: AuthUser | undefined;

    service
      .login({ email: standardUser.email, motDePasse: 'Secret123!' })
      .subscribe((user) => {
        result = user;
      });

    const req = httpMock.expectOne('/api/v1/auth/login');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      email: standardUser.email,
      motDePasse: 'Secret123!',
    });

    req.flush({ user: standardUser });

    expect(result).toEqual(standardUser);
    expect(service.currentUser()).toEqual(standardUser);
    expect(service.isAuthenticated()).toBe(true);
    expect(service.hasLevel(3)).toBe(true);
    expect(service.hasLevel(4)).toBe(false);
    expect(service.isTreasurer()).toBe(false);
  });

  it('isTreasurer doit retourner true pour un trésorier ou un niveau 5', () => {
    service.login({ email: treasurerUser.email, motDePasse: 'x' }).subscribe();
    httpMock.expectOne('/api/v1/auth/login').flush({ user: treasurerUser });
    expect(service.isTreasurer()).toBe(true);

    service.login({ email: superAdmin.email, motDePasse: 'x' }).subscribe();
    httpMock.expectOne('/api/v1/auth/login').flush({ user: superAdmin });
    expect(service.isTreasurer()).toBe(true);
  });

  it('initSession doit restaurer l utilisateur si /me répond 200', () => {
    service.initSession().subscribe();

    const req = httpMock.expectOne('/api/v1/auth/me');
    expect(req.request.method).toBe('GET');
    req.flush({ user: standardUser });

    expect(service.currentUser()).toEqual(standardUser);
  });

  it('initSession doit remettre la session à null si /me échoue', () => {
    service.initSession().subscribe();

    const req = httpMock.expectOne('/api/v1/auth/me');
    req.flush({ message: 'Non authentifié' }, { status: 401, statusText: 'Unauthorized' });

    expect(service.currentUser()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);
  });

  it('refresh doit renouveler l utilisateur courant', () => {
    service.refresh().subscribe();

    const req = httpMock.expectOne('/api/v1/auth/refresh');
    expect(req.request.method).toBe('POST');
    req.flush({ user: superAdmin });

    expect(service.currentUser()).toEqual(superAdmin);
  });

  it('logout doit vider la session même en cas d erreur réseau', () => {
    service.login({ email: standardUser.email, motDePasse: 'x' }).subscribe();
    httpMock.expectOne('/api/v1/auth/login').flush({ user: standardUser });

    service.logout().subscribe();
    const req = httpMock.expectOne('/api/v1/auth/logout');
    expect(req.request.method).toBe('POST');
    req.flush({}, { status: 500, statusText: 'Server Error' });

    expect(service.currentUser()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);
  });

  it('clearSession doit vider currentUser', () => {
    service.login({ email: standardUser.email, motDePasse: 'x' }).subscribe();
    httpMock.expectOne('/api/v1/auth/login').flush({ user: standardUser });

    service.clearSession();

    expect(service.currentUser()).toBeNull();
  });
});