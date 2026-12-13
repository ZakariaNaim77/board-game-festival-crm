import {
  Service,
  inject,
  signal,
  computed
} from '@angular/core';

import { tap } from 'rxjs';

import { HttpClient } from '@angular/common/http';

import {
  ZoneTarifaire,
  ZoneTarifaireDraft
} from '../models/zone-tarifaire.model';


@Service()
export class ZoneTarifaireService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl =
    '/api/v1/zones-tarifaires';


  private readonly _zones =
    signal<ZoneTarifaire[]>([]);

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
      .get<ZoneTarifaire[]>(
        this.apiUrl
      )
      .subscribe({

        next: zones => {
          this._zones.set(zones);
          this._loading.set(false);
        },

        error: () => {
          this._error.set(
            'Erreur lors du chargement des zones tarifaires'
          );

          this._loading.set(false);
        }

      });
  }

  clear(): void {
    this._zones.set([]);
    this._error.set(null);
    this._loading.set(false);
  }

  findById(
    id: number
  ): ZoneTarifaire | undefined {

    return this.zones()
      .find(zone => zone.id === id);
  }


  create(data: ZoneTarifaireDraft) {
    this._error.set(null);

    return this.http
      .post<ZoneTarifaire>(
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

          error: () => {
            this._error.set(
              'Erreur lors de la création de la zone tarifaire'
            );
          }
        })
      );
  }

  update(
    id: number,
    data: ZoneTarifaireDraft
  ) {
    this._error.set(null);

    return this.http
      .put<ZoneTarifaire>(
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

          error: (error) => {
            console.error('Error updating zone tarifaire with ID:', id, error);
            this._error.set(
              'Erreur lors de la modification de la zone tarifaire'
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
            'Erreur lors de la suppression de la zone tarifaire'
          );
        }
      })
    );
}
}