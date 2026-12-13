import {
  TestBed
} from '@angular/core/testing';

import {
  provideHttpClient
} from '@angular/common/http';

import {
  provideHttpClientTesting,
  HttpTestingController
} from '@angular/common/http/testing';

import {
  FestivalService
} from './festival';


describe('FestivalService', () => {

  let service:
    FestivalService;

  let httpMock:
    HttpTestingController;


  beforeEach(() => {

    TestBed.configureTestingModule({

      providers: [

        FestivalService,

        provideHttpClient(),

        provideHttpClientTesting()

      ]

    });


    service =
      TestBed.inject(
        FestivalService
      );

    httpMock =
      TestBed.inject(
        HttpTestingController
      );
  });


  afterEach(() => {

    httpMock.verify();

  });


  it('doit créer le service', () => {

    expect(service)
      .toBeTruthy();

  });


  it('load doit charger les festivals', () => {

    service.load();


    const request =
      httpMock.expectOne(
        '/api/v1/festivals'
      );


    expect(
      request.request.method
    ).toBe('GET');


    request.flush([
      {
        id: 1,
        nom: 'Festival Test',
        date_debut: '2027-05-10',
        date_fin: '2027-05-12',
        est_courant: true,
        est_publie: true
      }
    ]);


    expect(
      service.festivals().length
    ).toBe(1);

    expect(
      service.festivalCount()
    ).toBe(1);

  });

});