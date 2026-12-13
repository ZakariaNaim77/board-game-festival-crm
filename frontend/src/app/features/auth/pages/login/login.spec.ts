import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { Login } from './login';

@Component({
  template: '',
})
class DummyHomeComponent {}

describe('Login', () => {
  let fixture: ComponentFixture<Login>;
  let httpMock: HttpTestingController;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Login],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([
          { path: '', component: DummyHomeComponent },
          { path: 'login', component: Login },
        ]),
      ],
    }).compileComponents();

    router = TestBed.inject(Router);
    httpMock = TestBed.inject(HttpTestingController);
    await router.navigateByUrl('/login');

    fixture = TestBed.createComponent(Login);
    fixture.detectChanges();
  });

  afterEach(() => {
    httpMock.verify();
  });

  function fillAndSubmit(email: string, password: string): void {
    const nativeEl = fixture.nativeElement as HTMLElement;
    const emailInput = nativeEl.querySelector(
      'input[formControlName="email"]',
    ) as HTMLInputElement;
    const passwordInput = nativeEl.querySelector(
      'input[formControlName="motDePasse"]',
    ) as HTMLInputElement;
    const form = nativeEl.querySelector('form') as HTMLFormElement;

    emailInput.value = email;
    emailInput.dispatchEvent(new Event('input'));
    passwordInput.value = password;
    passwordInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  }

  it('doit créer le composant', () => {
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('ne soumet pas le formulaire si les champs sont invalides', () => {
    fillAndSubmit('email-invalide', '');

    httpMock.expectNone('/api/v1/auth/login');
  });

  it('connecte l utilisateur et redirige vers / en cas de succès', async () => {
    fillAndSubmit('admin@festival.test', 'Secret123!');

    const req = httpMock.expectOne('/api/v1/auth/login');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({
      email: 'admin@festival.test',
      motDePasse: 'Secret123!',
    });

    req.flush({
      user: {
        id: 1,
        email: 'admin@festival.test',
        niveauRole: 5,
        estTresorier: true,
      },
    });

    await fixture.whenStable();
    expect(router.url).toBe('/');
  });

  it('affiche le message d erreur renvoyé par l API en cas d échec', () => {
    fillAndSubmit('admin@festival.test', 'MauvaisMotDePasse');

    const req = httpMock.expectOne('/api/v1/auth/login');
    req.flush(
      { message: 'Identifiants invalides.' },
      { status: 401, statusText: 'Unauthorized' },
    );

    fixture.detectChanges();

    const banner = (fixture.nativeElement as HTMLElement).querySelector(
      '.error-banner',
    );
    expect(banner?.textContent?.trim()).toBe('Identifiants invalides.');
  });
});