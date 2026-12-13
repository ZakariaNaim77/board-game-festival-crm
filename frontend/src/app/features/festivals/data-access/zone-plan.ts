import {
  Service,
  inject,
  signal,
  computed
} from '@angular/core';
import { tap } from 'rxjs';

import {
  HttpClient,
  HttpErrorResponse
} from '@angular/common/http';

import {
  ZonePlan,
  ZonePlanDraft
} from '../models/zone-plan.model';

function getServerErrorMessage(error: unknown): string | null {
  if (
    error instanceof HttpErrorResponse &&
    typeof error.error?.message === 'string'
  ) {
    return error.error.message;
  }

  return null;
}


@Service()
export class ZonePlanService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    '/api/v1/zones-plan';


  private readonly _zones =
    signal<ZonePlan[]>([]);

  readonly zones =
    this._zones.asReadonly();


  private readonly _loading =
    signal(false);

  readonly loading =
    this._loading.asReadonly();


  private readonly _error =
    signal<string | null>(null);

  readonly error =
    this._error.asReadonly();


  readonly zoneCount = computed(
    () => this.zones().length
  );


  load(): void {

    this._loading.set(true);
    this._error.set(null);

    this.http
      .get<ZonePlan[]>(
        this.apiUrl
      )
      .subscribe({

        next: zones => {
          this._zones.set(zones);
          this._loading.set(false);
        },

        error: () => {
          this._error.set(
            'Erreur lors du chargement des zones de plan'
          );

          this._loading.set(false);
        }

      });
  }


  findById(
    id: number
  ): ZonePlan | undefined {

    return this.zones()
      .find(zone => zone.id === id);
  }


  create(data: ZonePlanDraft) {
    this._error.set(null);

    return this.http
      .post<ZonePlan>(
        this.apiUrl,
        data
      )
      .pipe(
        tap({
          next: zone => {
            this._zones.update(
              zones => [
                ...zones,
                zone
              ]
            );
          },

          error: (error: unknown) => {
            console.error('Error creating zone plan with data:', data, error);
            this._error.set(
              getServerErrorMessage(error) ??
              'Erreur lors de la création de la zone de plan'
            );
          }
        })
      );
  }

  update(
    id: number,
    data: ZonePlanDraft
  ) {
    this._error.set(null);

    return this.http
      .put<ZonePlan>(
        `${this.apiUrl}/${id}`,
        data
      )
      .pipe(
        tap({
          next: updatedZone => {
            this._zones.update(
              zones =>
                zones.map(
                  zone =>
                    zone.id === id
                      ? updatedZone
                      : zone
                )
            );
          },

          error: (error: unknown) => {
            this._error.set(
              getServerErrorMessage(error) ??
              'Erreur lors de la modification de la zone de plan'
            );
          }
        })
      );
  }


  remove(id: number) {
  this._error.set(null);

  return this.http
    .delete<void>(
      `${this.apiUrl}/${id}`
    )
    .pipe(
      tap({
        next: () => {
          this._zones.update(
            zones =>
              zones.filter(
                zone =>
                  zone.id !== id
              )
          );
        },

        error: () => {
          this._error.set(
            'Erreur lors de la suppression de la zone de plan'
          );
        }
      })
    );
}
}