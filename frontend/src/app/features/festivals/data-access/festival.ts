import {
  Service,
  inject,
  signal,
  computed
} from '@angular/core';

import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';

import {
  Festival,
  FestivalDraft
} from '../models/festival.model';


@Service()
export class FestivalService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = '/api/v1/festivals';


  private readonly _festivals =
    signal<Festival[]>([]);

  readonly festivals =
    this._festivals.asReadonly();


  private readonly _loading =
    signal(false);

  readonly loading =
    this._loading.asReadonly();


  private readonly _error =
    signal<string | null>(null);

  readonly error =
    this._error.asReadonly();


  readonly festivalCount = computed(
    () => this.festivals().length
  );


  load(): void {

    this._loading.set(true);
    this._error.set(null);

    this.http
      .get<Festival[]>(this.apiUrl)
      .subscribe({

        next: festivals => {
          this._festivals.set(festivals);
          this._loading.set(false);
        },

        error: () => {
          this._error.set(
            'Erreur lors du chargement des festivals'
          );

          this._loading.set(false);
        }

      });
  }


  findById(
    id: number
  ): Festival | undefined {

    return this.festivals()
      .find(
        festival =>
          festival.id === id
      );
  }


  getById(id: number) {

    this._error.set(null);

    return this.http
      .get<Festival>(
        `${this.apiUrl}/${id}`
      )
      .pipe(
        tap({
          error: () => {
            this._error.set(
              'Erreur lors du chargement du festival'
            );
          }
        })
      );
  }


  create(
    data: FestivalDraft
  ) {

    this._error.set(null);

    return this.http
      .post<Festival>(
        this.apiUrl,
        data
      )
      .pipe(
        tap({

          next: festival => {

            this._festivals.update(
              festivals => [
                ...festivals,
                festival
              ]
            );

          },

          error: (error) => {

            console.error(
              'Erreur création festival :',
              error
            );

            this._error.set(
              'Erreur lors de la création du festival'
            );

          }

        })
      );
  }


  update(
    id: number,
    data: FestivalDraft
  ) {

    this._error.set(null);

    return this.http
      .put<Festival>(
        `${this.apiUrl}/${id}`,
        data
      )
      .pipe(
        tap({

          next: updatedFestival => {

            this._festivals.update(
              festivals =>
                festivals.map(
                  festival =>
                    festival.id === id
                      ? updatedFestival
                      : festival
                )
            );

          },

          error: () => {

            this._error.set(
              'Erreur lors de la modification du festival'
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

            this._festivals.update(
              festivals =>
                festivals.filter(
                  festival =>
                    festival.id !== id
                )
            );

          },

          error: () => {

            this._error.set(
              'Erreur lors de la suppression du festival'
            );

          }

        })
      );
  }
}