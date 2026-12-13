import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import {
  signal
} from '@angular/core';

import {
  of
} from 'rxjs';

import {
  FestivalDetailComponent
} from './festival-detail';

import {
  FestivalService
} from '../../data-access/festival';


describe('FestivalDetailComponent', () => {

  let component:
    FestivalDetailComponent;

  let fixture:
    ComponentFixture<FestivalDetailComponent>;


  const festival = {

    id: 1,

    nom: 'Festival Test',

    date_debut:
      '2027-05-10',

    date_fin:
      '2027-05-12',

    est_courant:
      true,

    est_publie:
      true

  };


  const festivalServiceMock = {

    getById: () =>
      of(festival)

  };


  const routerMock = {

    navigate: () =>
      Promise.resolve(true)

  };


  const routeMock = {

    snapshot: {

      paramMap: {

        get: (name: string) =>
          name === 'id'
            ? '1'
            : null

      }

    }

  };


  beforeEach(async () => {

    await TestBed.configureTestingModule({

      imports: [
        FestivalDetailComponent
      ],

      providers: [

        {
          provide:
            FestivalService,

          useValue:
            festivalServiceMock
        },

        {
          provide:
            ActivatedRoute,

          useValue:
            routeMock
        },

        {
          provide:
            Router,

          useValue:
            routerMock
        }

      ]

    })
    .compileComponents();


    fixture =
      TestBed.createComponent(
        FestivalDetailComponent
      );

    component =
      fixture.componentInstance;

    fixture.detectChanges();
  });


  it('doit créer le composant', () => {

    expect(component)
      .toBeTruthy();

  });


  it('doit charger le festival', () => {

    expect(
      component.festival()
    ).toEqual(festival);

  });


  it('doit utiliser le nom du festival comme titre', () => {

    expect(
      component.title()
    ).toBe('Festival Test');

  });

});