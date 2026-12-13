import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import {
  signal
} from '@angular/core';

import {
  of
} from 'rxjs';

import {
  ZonePlanFormComponent
} from './zone-plan-form';

import {
  ZonePlanService
} from '../../data-access/zone-plan';

import {
  ZoneTarifaireService
} from '../../data-access/zone-tarifaire';


describe('ZonePlanFormComponent', () => {

  let component:
    ZonePlanFormComponent;

  let fixture:
    ComponentFixture<ZonePlanFormComponent>;


  const zonePlanServiceMock = {

    error: signal<string | null>(null),

    create: () =>
      of({
        id: 1,
        festival_id: 1,
        zone_tarifaire_id: 1,
        nom: 'Zone Plan A',
        nb_tables_total: 10
      }),

    update: () =>
      of({
        id: 1,
        festival_id: 1,
        zone_tarifaire_id: 1,
        nom: 'Zone Plan Modifiée',
        nb_tables_total: 20
      })

  };


  const zoneTarifaireServiceMock = {

    zones: signal([
      {
        id: 1,
        festival_id: 1,
        nom: 'Zone Tarifaire A',
        nb_tables_total: 20,
        surface_m2_par_table: 4,
        prix_table_centimes: 5000,
        prix_m2_centimes: 1500
      }
    ]),

    load: () => {}

  };


  beforeEach(async () => {

    await TestBed.configureTestingModule({

      imports: [
        ZonePlanFormComponent
      ],

      providers: [

        {
          provide: ZonePlanService,
          useValue: zonePlanServiceMock
        },

        {
          provide: ZoneTarifaireService,
          useValue: zoneTarifaireServiceMock
        }

      ]

    })
    .compileComponents();


    fixture =
      TestBed.createComponent(
        ZonePlanFormComponent
      );

    component =
      fixture.componentInstance;


    fixture.componentRef.setInput(
      'festivalId',
      1
    );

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


  it('le formulaire vide doit être invalide', () => {

    expect(
      component.form.invalid
    ).toBe(true);

  });


  it('doit afficher uniquement les zones tarifaires du festival', () => {

    expect(
      component.zonesTarifaires().length
    ).toBe(1);

  });


  it('edit doit préremplir le formulaire', () => {

    component.edit({

      id: 1,

      festival_id: 1,

      zone_tarifaire_id: 1,

      nom: 'Zone Plan A',

      nb_tables_total: 10

    });


    expect(
      component.isEditMode()
    ).toBe(true);


    expect(
      component.form.controls.nom.value
    ).toBe('Zone Plan A');


    expect(
      component.form.controls.zone_tarifaire_id.value
    ).toBe(1);

  });


  it('reset doit revenir au mode création', () => {

    component.edit({

      id: 1,

      festival_id: 1,

      zone_tarifaire_id: 1,

      nom: 'Zone Plan A',

      nb_tables_total: 10

    });


    component.reset();


    expect(
      component.isEditMode()
    ).toBe(false);

  });

});