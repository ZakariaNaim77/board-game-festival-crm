import {
  Component,
  computed,
  effect,
  inject,
  signal
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import {
  Festival,
  FestivalFormModel,
  emptyFestivalForm,
  festivalToForm,
  toFestivalDraft
} from '../../models/festival.model';

import {
  FestivalService
} from '../../data-access/festival';


@Component({
  selector: 'app-festival-form',
  imports: [
    ReactiveFormsModule
  ],
  templateUrl: './festival-form.html',
  styleUrl: './festival-form.css',
})
export class FestivalFormComponent {

  private readonly fb =
    inject(FormBuilder);

  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);

  readonly festivalService =
    inject(FestivalService);


  readonly editingFestival =
    signal<Festival | null>(null);


  readonly isSubmitting =
    signal(false);


  readonly submitError =
    signal<string | null>(null);

  private readonly shouldPrefillFromCurrentFestival =
    signal(false);

  private hasPrefilledFromCurrentFestival = false;


  readonly isEditMode = computed(
    () => this.editingFestival() !== null
  );


  readonly form = this.fb.nonNullable.group({

    nom: [
      '',
      [
        Validators.required
      ]
    ],

    date_debut: [
      '',
      [
        Validators.required
      ]
    ],

    date_fin: [
      '',
      [
        Validators.required
      ]
    ],

    est_courant: [
      false
    ],

    est_publie: [
      false
    ]

  });

  private readonly prefillCurrentFestivalEffect = effect(() => {
  const festival = this.festivalService
    .festivals()
    .find(item => item.est_courant);

  if (
    !this.shouldPrefillFromCurrentFestival() ||
    this.hasPrefilledFromCurrentFestival ||
    !festival
  ) {
    return;
  }

  const formValue = festivalToForm(festival);

  this.form.patchValue({
    nom: formValue.nom,
    date_debut: formValue.date_debut,
    date_fin: formValue.date_fin
  });

  this.hasPrefilledFromCurrentFestival = true;
  });


  constructor() {

    const idParam =
      this.route.snapshot.paramMap.get('id');


    if (!idParam) {
      this.resetForm();
      this.shouldPrefillFromCurrentFestival.set(true);
      this.festivalService.load();
      return;
    }


    const id =
      Number(idParam);


    if (!Number.isInteger(id) || id <= 0) {

      this.router.navigate([
        '/festivals'
      ]);

      return;
    }


    this.loadFestival(id);
  }


  private loadFestival(
    id: number
  ): void {

    this.festivalService
      .getById(id)
      .subscribe({

        next: festival => {

          this.editingFestival.set(
            festival
          );

          this.form.setValue(
            festivalToForm(
              festival
            )
          );

        },

        error: () => {

          this.router.navigate([
            '/festivals'
          ]);

        }

      });
  }


  submit(): void {

    if (
      this.form.invalid ||
      this.isSubmitting()
    ) {

      this.form.markAllAsTouched();

      return;
    }


    this.submitError.set(null);


    const formValue:
      FestivalFormModel =
      this.form.getRawValue();


    let draft;

    try {

      draft =
        toFestivalDraft(
          formValue
        );

    } catch (error) {

      this.submitError.set(
        error instanceof Error
          ? error.message
          : 'Données invalides.'
      );

      return;
    }


    this.isSubmitting.set(true);


    const festival =
      this.editingFestival();


    const request$ =
      festival

        ? this.festivalService.update(
            festival.id,
            draft
          )

        : this.festivalService.create(
            draft
          );


    request$.subscribe({

      next: () => {

        this.isSubmitting.set(false);

        this.router.navigate([
          '/festivals'
        ]);

      },

      error: () => {

        this.isSubmitting.set(false);

        this.submitError.set(
          this.festivalService.error()
          ?? 'Une erreur est survenue.'
        );

      }

    });
  }


  cancel(): void {

    this.router.navigate([
      '/festivals'
    ]);
  }


  private resetForm(): void {

    this.editingFestival.set(null);

    this.form.reset(
      emptyFestivalForm()
    );
  }
}