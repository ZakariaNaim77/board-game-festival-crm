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
  ZonePlanService
} from './zone-plan';


describe('ZonePlanService', () => {

  let service:
    ZonePlanService;

  let httpMock:
    HttpTestingController;


  beforeEach(() => {

    TestBed.configureTestingModule({

      providers: [

        ZonePlanService,

        provideHttpClient(),

        provideHttpClientTesting()

      ]

    });


    service =
      TestBed.inject(
        ZonePlanService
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


  it('load doit charger les zones de plan', () => {

    service.load();


    const request =
      httpMock.expectOne(
        '/api/v1/zones-plan'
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