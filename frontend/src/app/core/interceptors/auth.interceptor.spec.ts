import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import type { AuthUser } from '../../shared/models/auth.model';
import { AuthService } from '../services/auth.service';
import { authInterceptor } from './auth.interceptor';

@Component({
  template: '',
})
class DummyComponent {}

describe('authInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;
  let authService: AuthService;
  let router: Router;

  const mockUser: AuthUser = {
    id: 1,
    email: 'admin@festival.test',
    niveauRole: 5,
    estTresorier: true,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'festivals', component: DummyComponent },
          { path: 'login', component: DummyComponent },
        ]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
      ],
    });

    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    authService = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('ajoute withCredentials uniquement pour les requêtes /api/v1', () => {
    http.get('/api/v1/festivals').subscribe();
    http.get('https://example.com/public').subscribe();

    const apiReq = httpMock.expectOne('/api/v1/festivals');
    const extReq = httpMock.expectOne('https://example.com/public');

    expect(apiReq.request.withCredentials).toBe(true);
    expect(extReq.request.withCredentials).toBe(false);

    apiReq.flush([]);
    extReq.flush({});
  });

  it('rafraîchit la session sur une 401 et rejoue la requête initiale', () => {
    let responseData: unknown;

    http.get('/api/v1/festivals').subscribe((data) => {
      responseData = data;
    });

    const firstReq = httpMock.expectOne('/api/v1/festivals');
    firstReq.flush({ message: 'Expiré' }, { status: 401, statusText: 'Unauthorized' });

    const refreshReq = httpMock.expectOne('/api/v1/auth/refresh');
    expect(refreshReq.request.method).toBe('POST');
    expect(refreshReq.request.withCredentials).toBe(true);
    refreshReq.flush({ user: mockUser });

    const retryReq = httpMock.expectOne('/api/v1/festivals');
    retryReq.flush([{ id: 1 }]);

    expect(responseData).toEqual([{ id: 1 }]);
    expect(authService.currentUser()).toEqual(mockUser);
  });

  it('ne tente pas de refresh sur une 401 de /api/v1/auth/login', () => {
    let errorStatus = 0;

    http.post('/api/v1/auth/login', {}).subscribe({
      error: (err) => {
        errorStatus = err.status;
      },
    });

    const loginReq = httpMock.expectOne('/api/v1/auth/login');
    loginReq.flush({ message: 'Invalide' }, { status: 401, statusText: 'Unauthorized' });

    httpMock.expectNone('/api/v1/auth/refresh');
    expect(errorStatus).toBe(401);
  });

  it('vide la session et redirige vers /login si le refresh échoue', async () => {
    await router.navigateByUrl('/festivals');

    authService.initSession().subscribe();
    httpMock.expectOne('/api/v1/auth/me').flush({ user: mockUser });

    let failed = false;
    http.get('/api/v1/festivals').subscribe({
      error: () => {
        failed = true;
      },
    });

    const firstReq = httpMock.expectOne('/api/v1/festivals');
    firstReq.flush({}, { status: 401, statusText: 'Unauthorized' });

    const refreshReq = httpMock.expectOne('/api/v1/auth/refresh');
    refreshReq.flush({}, { status: 401, statusText: 'Unauthorized' });

    await new Promise((resolve) => setTimeout(resolve, 0));

    expect(failed).toBe(true);
    expect(authService.currentUser()).toBeNull();
    expect(router.url).toBe('/login');
  });
});