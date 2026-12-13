import {
  ComponentFixture,
  TestBed
} from '@angular/core/testing';

import {
  PageHeaderComponent
} from './page-header';


describe('PageHeaderComponent', () => {

  let component:
    PageHeaderComponent;

  let fixture:
    ComponentFixture<PageHeaderComponent>;


  beforeEach(async () => {

    await TestBed.configureTestingModule({

      imports: [
        PageHeaderComponent
      ]

    })
    .compileComponents();


    fixture =
      TestBed.createComponent(
        PageHeaderComponent
      );

    component =
      fixture.componentInstance;


    fixture.componentRef.setInput(
      'title',
      'Festivals'
    );


    fixture.componentRef.setInput(
      'subtitle',
      'Liste des festivals'
    );


    fixture.detectChanges();
  });


  it('doit créer le composant', () => {

    expect(component)
      .toBeTruthy();

  });


  it('doit recevoir le titre', () => {

    expect(
      component.title()
    ).toBe('Festivals');

  });


  it('doit recevoir le sous-titre', () => {

    expect(
      component.subtitle()
    ).toBe(
      'Liste des festivals'
    );

  });

});