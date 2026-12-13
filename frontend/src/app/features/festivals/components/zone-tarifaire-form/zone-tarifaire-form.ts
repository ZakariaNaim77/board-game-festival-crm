import {
  Component,
  computed,
  inject,
  input,
  output,
  signal
} from '@angular/core';

import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  ZoneTarifaire,
  ZoneTarifaireFormModel,
  emptyZoneTarifaireForm,
  toZoneTarifaireDraft,
  zoneTarifaireToForm
} from '../../models/zone-tarifaire.model';

import {
  ZoneTarifaireService
} from '../../data-access/zone-tarifaire';


@Component({
  selector: 'app-zone-tarifaire-form',

  imports: [
    ReactiveFormsModule
  ],

  templateUrl: './zone-tarifaire-form.html',
  styleUrl: './zone-tarifaire-form.css',
})
export class ZoneTarifaireFormComponent {

  private readonly fb =
    inject(FormBuilder);

  readonly zoneTarifaireService =
    inject(ZoneTarifaireService);


  readonly festivalId =
    input.required<number>();


  readonly saved =
    output<void>();

  readonly cancelled =
    output<void>();


  readonly editingZone =
    signal<ZoneTarifaire | null>(null);

  readonly isSubmitting =
    signal(false);

  readonly submitError =
    signal<string | null>(null);


  readonly isEditMode = computed(
    () => this.editingZone() !== null
  );


  readonly form =
    this.fb.nonNullable.group({

      nom: [
        '',
        [
          Validators.required
        ]
      ],

      nb_tables_total: [
        1,
        [
          Validators.required,
          Validators.min(1)
        ]
      ],

      surface_m2_par_table: [
        4,
        [
          Validators.required,
          Validators.min(0.01)
        ]
      ],

      prix_table_centimes: [
        0,
        [
          Validators.required,
          Validators.min(0)
        ]
      ],

      prix_m2_centimes: [
        0,
        [
          Validators.required,
          Validators.min(0)
        ]
      ]

    });


  edit(
    zone: ZoneTarifaire
  ): void {

    this.editingZone.set(
      zone
    );

    const value =
      zoneTarifaireToForm(zone);

    this.form.setValue({

      nom:
        value.nom,

      nb_tables_total:
        value.nb_tables_total,

      surface_m2_par_table:
        value.surface_m2_par_table,

      prix_table_centimes:
        value.prix_table_centimes,

      prix_m2_centimes:
        value.prix_m2_centimes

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


    const formValue =
      this.form.getRawValue();


    const model:
      ZoneTarifaireFormModel = {

        festival_id:
          this.festivalId(),

        nom:
          formValue.nom,

        nb_tables_total:
          formValue.nb_tables_total,

        surface_m2_par_table:
          formValue.surface_m2_par_table,

        prix_table_centimes:
          formValue.prix_table_centimes,

        prix_m2_centimes:
          formValue.prix_m2_centimes

      };


    let draft;

    try {

      draft =
        toZoneTarifaireDraft(
          model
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


    const zone =
      this.editingZone();


    const request$ =
      zone

        ? this.zoneTarifaireService
            .update(
              zone.id,
              draft
            )

        : this.zoneTarifaireService
            .create(
              draft
            );


    request$.subscribe({

      next: () => {

        this.isSubmitting.set(false);

        this.reset();

        this.saved.emit();

      },

      error: () => {

        this.isSubmitting.set(false);

        this.submitError.set(
          this.zoneTarifaireService.error()
          ?? 'Une erreur est survenue.'
        );

      }

    });
  }


  reset(): void {

    this.editingZone.set(null);

    this.form.reset({

      nom:
        emptyZoneTarifaireForm(
          this.festivalId()
        ).nom,

      nb_tables_total:
        emptyZoneTarifaireForm(
          this.festivalId()
        ).nb_tables_total,

      surface_m2_par_table:
        emptyZoneTarifaireForm(
          this.festivalId()
        ).surface_m2_par_table,

      prix_table_centimes:
        emptyZoneTarifaireForm(
          this.festivalId()
        ).prix_table_centimes,

      prix_m2_centimes:
        emptyZoneTarifaireForm(
          this.festivalId()
        ).prix_m2_centimes

    });

    this.submitError.set(null);
  }


  cancel(): void {

    this.reset();

    this.cancelled.emit();
  }
}