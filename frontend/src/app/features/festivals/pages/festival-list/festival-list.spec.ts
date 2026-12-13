import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import { vi } from 'vitest';

import {
  provideRouter,
  Router
} from '@angular/router';

import {
  FestivalListComponent
} from './festival-list';

import {
  FestivalService
} from '../../data-access/festival';

import {
  Festival
} from '../../models/festival.model';


describe('FestivalListComponent', () => {

  let component: FestivalListComponent;
  let fixture: ComponentFixture<FestivalListComponent>;
  let router: Router;

  const festival1: Festival = {
    id: 1,
    nom: 'Festival 1',
    date_debut: '2027-05-10',
    date_fin: '2027-05-12',
    est_courant: true,
    est_publie: true
  };

  const festival2: Festival = {
    id: 2,
    nom: 'Festival 2',
    date_debut: '2027-06-10',
    date_fin: '2027-06-12',
    est_courant: false,
    est_publie: true
  };


  beforeEach(async () => {

    await TestBed.configureTestingModule({
      imports: [
        FestivalListComponent
      ],

      providers: [
        FestivalService,
        provideRouter([])
      ]
    })
    .compileComponents();


    fixture =
      TestBed.createComponent(
        FestivalListComponent
      );

    component =
      fixture.componentInstance;

    router =
      TestBed.inject(Router);
  });


  it('doit créer le composant', () => {

    expect(component)
      .toBeTruthy();

  });


  it('doit sélectionner un festival', () => {

    component.toggleSelection(
      festival1
    );

    expect(
      component.selectedIds()
    ).toEqual([1]);

  });


  it('doit désélectionner un festival déjà sélectionné', () => {

    component.toggleSelection(
      festival1
    );

    component.toggleSelection(
      festival1
    );

    expect(
      component.selectedIds()
    ).toEqual([]);

  });


  it('doit permettre plusieurs sélections', () => {

    component.toggleSelection(
      festival1
    );

    component.toggleSelection(
      festival2
    );

    expect(
      component.selectedIds()
    ).toEqual([1, 2]);

  });


  it('canEdit doit être vrai avec une seule sélection', () => {

    component.toggleSelection(
      festival1
    );

    expect(
      component.canEdit()
    ).toBe(true);

  });


  it('canEdit doit être faux avec plusieurs sélections', () => {

    component.toggleSelection(
      festival1
    );

    component.toggleSelection(
      festival2
    );

    expect(
      component.canEdit()
    ).toBe(false);

  });


  it('canDelete doit être vrai avec au moins une sélection', () => {

    component.toggleSelection(
      festival1
    );

    expect(
      component.canDelete()
    ).toBe(true);

  });


  it('canDelete doit être faux sans sélection', () => {

    expect(
      component.canDelete()
    ).toBe(false);

  });


  it('canViewDetails doit être vrai avec une seule sélection', () => {

    component.toggleSelection(
      festival1
    );

    expect(
      component.canViewDetails()
    ).toBe(true);

  });


  it('clearSelection doit supprimer toutes les sélections', () => {

    component.toggleSelection(
      festival1
    );

    component.toggleSelection(
      festival2
    );

    component.clearSelection();

    expect(
      component.selectedIds()
    ).toEqual([]);

  });


  it('viewSelectedDetails doit naviguer vers le détail du festival sélectionné', async () => {

    const navigateSpy =
    vi.spyOn(
      router,
      'navigate'
    );

    component.toggleSelection(
      festival1
    );

    component.viewSelectedDetails();

    expect(
      navigateSpy
    ).toHaveBeenCalledWith(
      [
        '/festivals',
        1
      ]
    );

  });

});