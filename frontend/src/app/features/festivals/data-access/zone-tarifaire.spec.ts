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
  ZoneTarifaireService
} from './zone-tarifaire';


describe('ZoneTarifaireService', () => {

  let service:
    ZoneTarifaireService;

  let httpMock:
    HttpTestingController;


  beforeEach(() => {

    TestBed.configureTestingModule({

      providers: [

        ZoneTarifaireService,

        provideHttpClient(),

        provideHttpClientTesting()

      ]

    });


    service =
      TestBed.inject(
        ZoneTarifaireService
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


  it('load doit charger les zones tarifaires', () => {

    service.load();


    const request =
      httpMock.expectOne(
        '/api/v1/zones-tarifaires'
      );


    expect(
      request.request.method
    ).toBe('GET');


    request.flush([]);


    expect(
      service.zones()
    ).toEqual([]);

  });

});