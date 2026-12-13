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
  ZoneTarifaireFormComponent
} from './zone-tarifaire-form';

import {
  ZoneTarifaireService
} from '../../data-access/zone-tarifaire';


describe('ZoneTarifaireFormComponent', () => {

  let component:
    ZoneTarifaireFormComponent;

  let fixture:
    ComponentFixture<ZoneTarifaireFormComponent>;


  const mockService = {

    error: signal<string | null>(null),

    create: () =>
      of({
        id: 1,
        festival_id: 1,
        nom: 'Zone A',
        nb_tables_total: 10,
        surface_m2_par_table: 4,
        prix_table_centimes: 5000,
        prix_m2_centimes: 1500
      }),

    update: () =>
      of({
        id: 1,
        festival_id: 1,
        nom: 'Zone modifiée',
        nb_tables_total: 20,
        surface_m2_par_table: 4,
        prix_table_centimes: 6000,
        prix_m2_centimes: 2000
      })

  };


  beforeEach(async () => {

    await TestBed.configureTestingModule({

      imports: [
        ZoneTarifaireFormComponent
      ],

      providers: [
        {
          provide: ZoneTarifaireService,
          useValue: mockService
        }
      ]

    })
    .compileComponents();


    fixture =
      TestBed.createComponent(
        ZoneTarifaireFormComponent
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


  it('doit devenir valide avec des données correctes', () => {

    component.form.setValue({

      nom: 'Zone A',

      nb_tables_total: 10,

      surface_m2_par_table: 4,

      prix_table_centimes: 5000,

      prix_m2_centimes: 1500

    });


    expect(
      component.form.valid
    ).toBe(true);

  });


  it('edit doit passer le formulaire en mode modification', () => {

    component.edit({

      id: 1,

      festival_id: 1,

      nom: 'Zone A',

      nb_tables_total: 10,

      surface_m2_par_table: 4,

      prix_table_centimes: 5000,

      prix_m2_centimes: 1500

    });


    expect(
      component.isEditMode()
    ).toBe(true);


    expect(
      component.form.controls.nom.value
    ).toBe('Zone A');

  });


  it('reset doit revenir au mode création', () => {

    component.edit({

      id: 1,

      festival_id: 1,

      nom: 'Zone A',

      nb_tables_total: 10,

      surface_m2_par_table: 4,

      prix_table_centimes: 5000,

      prix_m2_centimes: 1500

    });


    component.reset();


    expect(
      component.isEditMode()
    ).toBe(false);

  });

});