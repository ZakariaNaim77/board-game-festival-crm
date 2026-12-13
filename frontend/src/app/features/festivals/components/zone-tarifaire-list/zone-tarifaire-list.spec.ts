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
  ZoneTarifaireListComponent
} from './zone-tarifaire-list';

import {
  ZoneTarifaireService
} from '../../data-access/zone-tarifaire';


describe('ZoneTarifaireListComponent', () => {

  let component:
    ZoneTarifaireListComponent;

  let fixture:
    ComponentFixture<ZoneTarifaireListComponent>;


  const mockService = {

    zones: signal([]),

    loading: signal(false),

    error: signal<string | null>(null),

    load: () => {},

    remove: () => of(void 0)

  };


  beforeEach(async () => {

    await TestBed.configureTestingModule({

      imports: [
        ZoneTarifaireListComponent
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
        ZoneTarifaireListComponent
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


  it('doit initialement avoir aucune zone', () => {

    expect(
      component.zones()
    ).toEqual([]);

  });

});