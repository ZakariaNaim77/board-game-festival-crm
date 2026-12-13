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
  ZonePlan,
  ZonePlanFormModel,
  emptyZonePlanForm,
  toZonePlanDraft,
  zonePlanToForm
} from '../../models/zone-plan.model';

import {
  ZonePlanService
} from '../../data-access/zone-plan';

import {
  ZoneTarifaireService
} from '../../data-access/zone-tarifaire';


@Component({
  selector: 'app-zone-plan-form',
  imports: [
    ReactiveFormsModule
  ],
  templateUrl: './zone-plan-form.html',
  styleUrl: './zone-plan-form.css',
})
export class ZonePlanFormComponent {

  private readonly fb =
    inject(FormBuilder);

  readonly zonePlanService =
    inject(ZonePlanService);

  readonly zoneTarifaireService =
    inject(ZoneTarifaireService);


  readonly festivalId =
    input.required<number>();


  readonly saved =
    output<void>();

  readonly cancelled =
    output<void>();


  readonly editingZone =
    signal<ZonePlan | null>(null);

  readonly isSubmitting =
    signal(false);

  readonly submitError =
    signal<string | null>(null);


  readonly isEditMode = computed(
    () => this.editingZone() !== null
  );


  readonly zonesTarifaires = computed(
    () =>
      this.zoneTarifaireService
        .zones()
        .filter(
          zone =>
            zone.festival_id ===
            this.festivalId()
        )
  );


  readonly form =
    this.fb.nonNullable.group({

      nom: [
        '',
        [
          Validators.required
        ]
      ],

      zone_tarifaire_id: [
        0,
        [
          Validators.required,
          Validators.min(1)
        ]
      ],

      nb_tables_total: [
        0,
        [
          Validators.required,
          Validators.min(0)
        ]
      ]

    });


  constructor() {
    this.zoneTarifaireService.load();
  }


  edit(
    zone: ZonePlan
  ): void {

    this.editingZone.set(
      zone
    );

    const value =
      zonePlanToForm(zone);

    this.form.setValue({

      nom:
        value.nom,

      zone_tarifaire_id:
        value.zone_tarifaire_id,

      nb_tables_total:
        value.nb_tables_total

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
      ZonePlanFormModel = {

        festival_id:
          this.festivalId(),

        zone_tarifaire_id:
          formValue.zone_tarifaire_id,

        nom:
          formValue.nom,

        nb_tables_total:
          formValue.nb_tables_total

      };


    let draft;

    try {

      draft =
        toZonePlanDraft(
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

        ? this.zonePlanService
            .update(
              zone.id,
              draft
            )

        : this.zonePlanService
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
          this.zonePlanService.error()
          ?? 'Une erreur est survenue.'
        );

      }

    });
  }


  reset(): void {

    this.editingZone.set(null);

    const empty =
      emptyZonePlanForm(
        this.festivalId()
      );

    this.form.reset({

      nom:
        empty.nom,

      zone_tarifaire_id:
        empty.zone_tarifaire_id,

      nb_tables_total:
        empty.nb_tables_total

    });

    this.submitError.set(null);
  }


  cancel(): void {

    this.reset();

    this.cancelled.emit();
  }
}