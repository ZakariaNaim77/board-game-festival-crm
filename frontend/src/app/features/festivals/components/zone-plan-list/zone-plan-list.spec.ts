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
  ZonePlanListComponent
} from './zone-plan-list';

import {
  ZonePlanService
} from '../../data-access/zone-plan';


describe('ZonePlanListComponent', () => {

  let component:
    ZonePlanListComponent;

  let fixture:
    ComponentFixture<ZonePlanListComponent>;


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
        ZonePlanListComponent
      ],

      providers: [
        {
          provide: ZonePlanService,
          useValue: mockService
        }
      ]

    })
    .compileComponents();


    fixture =
      TestBed.createComponent(
        ZonePlanListComponent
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