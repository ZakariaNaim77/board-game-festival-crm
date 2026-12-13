import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import {
  FestivalCardComponent
} from './festival-card';

import {
  Festival,
  getAvailableTablesForFestival
} from '../../models/festival.model';


describe('FestivalCardComponent', () => {

  let component: FestivalCardComponent;
  let fixture: ComponentFixture<FestivalCardComponent>;

  const festival: Festival = {
    id: 1,
    nom: 'Festival Test',
    date_debut: new Date(2027, 4, 10).toISOString(),
    date_fin: new Date(2027, 4, 12).toISOString(),
    est_courant: true,
    est_publie: true
  };


  beforeEach(async () => {

    await TestBed.configureTestingModule({
      imports: [
        FestivalCardComponent
      ]
    })
    .compileComponents();


    fixture =
      TestBed.createComponent(
        FestivalCardComponent
      );

    component =
      fixture.componentInstance;


    fixture.componentRef.setInput(
      'festival',
      festival
    );

    fixture.componentRef.setInput(
      'availableTables',
      35
    );

    fixture.detectChanges();
  });


  it('doit créer le composant', () => {

    expect(component)
      .toBeTruthy();

  });


  it('doit afficher le statut Festival courant', () => {

    expect(
      component.statusLabel()
    ).toBe('Festival courant');

  });

  it('doit afficher les dates au format français et les tables disponibles', () => {
    const text = fixture.nativeElement.textContent.replace(/\s+/g, ' ');

    expect(text).toContain('Du 10/05/2027 au 12/05/2027');
    expect(text).toContain('Tables disponibles : 35');
  });

  it('compte les tables restantes dans les zones tarifaires du festival', () => {
    const availableTables = getAvailableTablesForFestival(
      1,
      [
        {
          id: 10,
          festival_id: 1,
          nom: 'Zone A',
          nb_tables_total: 50,
          surface_m2_par_table: 4,
          prix_table_centimes: 5000,
          prix_m2_centimes: 1500
        },
        {
          id: 11,
          festival_id: 1,
          nom: 'Zone B',
          nb_tables_total: 20,
          surface_m2_par_table: 4,
          prix_table_centimes: 5000,
          prix_m2_centimes: 1500
        },
        {
          id: 12,
          festival_id: 2,
          nom: 'Autre festival',
          nb_tables_total: 100,
          surface_m2_par_table: 4,
          prix_table_centimes: 5000,
          prix_m2_centimes: 1500
        }
      ],
      [
        {
          id: 20,
          festival_id: 1,
          zone_tarifaire_id: 10,
          nom: 'Plan A',
          nb_tables_total: 30
        },
        {
          id: 21,
          festival_id: 1,
          zone_tarifaire_id: 11,
          nom: 'Plan B',
          nb_tables_total: 5
        }
      ]
    );

    expect(availableTables).toBe(35);
  });

  it('doit émettre le festival lors de la sélection', () => {

    let emittedFestival:
      Festival | undefined;


    component.selectionChange.subscribe(
      value => {
        emittedFestival = value;
      }
    );


    component.toggleSelection();


    expect(
      emittedFestival
    ).toEqual(festival);

  });

});