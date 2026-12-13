import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import {
  provideRouter
} from '@angular/router';

import {
  provideHttpClient
} from '@angular/common/http';

import {
  provideHttpClientTesting,
  HttpTestingController
} from '@angular/common/http/testing';

import {
  FestivalFormComponent
} from './festival-form';

import {
  FestivalService
} from '../../data-access/festival';


describe('FestivalFormComponent', () => {

  let component:
    FestivalFormComponent;

  let fixture:
    ComponentFixture<FestivalFormComponent>;

  let httpMock:
    HttpTestingController;


  beforeEach(async () => {

    await TestBed.configureTestingModule({

      imports: [
        FestivalFormComponent
      ],

      providers: [

        FestivalService,

        provideRouter([]),

        provideHttpClient(),

        provideHttpClientTesting()

      ]

    })
    .compileComponents();


    fixture =
      TestBed.createComponent(
        FestivalFormComponent
      );

    component =
      fixture.componentInstance;

    httpMock =
      TestBed.inject(HttpTestingController);

    fixture.detectChanges();

    httpMock
      .expectOne('/api/v1/festivals')
      .flush([
        {
          id: 1,
          nom: 'Festival courant',
          date_debut: new Date(2027, 4, 10).toISOString(),
          date_fin: new Date(2027, 4, 12).toISOString(),
          est_courant: true,
          est_publie: true
        }
      ]);

    fixture.detectChanges();
  });


  it('doit créer le composant', () => {

    expect(component)
      .toBeTruthy();

  });


  it('doit commencer en mode création', () => {

    expect(
      component.isEditMode()
    ).toBe(false);

  });


  it('préremplit automatiquement le nom et les dates depuis le festival en cours sans copier ses statuts', () => {
    expect(component.form.getRawValue()).toEqual({
      nom: 'Festival courant',
      date_debut: '2027-05-10',
      date_fin: '2027-05-12',
      est_courant: false,
      est_publie: false
    });
  });


  it('doit devenir valide avec des données correctes', () => {

    component.form.setValue({

      nom: 'Festival Test',

      date_debut:
        '2027-05-10',

      date_fin:
        '2027-05-12',

      est_courant:
        false,

      est_publie:
        false

    });


    expect(
      component.form.valid
    ).toBe(true);

  });

});