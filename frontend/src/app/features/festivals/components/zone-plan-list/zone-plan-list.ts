import {
  Component,
  computed,
  inject,
  input,
  signal,
  viewChild
} from '@angular/core';

import {
  ZonePlanService
} from '../../data-access/zone-plan';

import {
  ZonePlan
} from '../../models/zone-plan.model';

import {
  ZonePlanFormComponent
} from '../zone-plan-form/zone-plan-form';


@Component({
  selector: 'app-zone-plan-list',

  imports: [
    ZonePlanFormComponent
  ],

  templateUrl: './zone-plan-list.html',
  styleUrl: './zone-plan-list.css',
})
export class ZonePlanListComponent {

  readonly festivalId =
    input.required<number>();

  readonly canManage =
    input(false);

  readonly showZoneTarifaire =
    input(false);

  readonly zonePlanService =
    inject(ZonePlanService);


  readonly showForm =
    signal(false);

  readonly zoneForm =
    viewChild(ZonePlanFormComponent);


  readonly zones = computed(
    () =>
      this.zonePlanService
        .zones()
        .filter(
          zone =>
            zone.festival_id ===
            this.festivalId()
        )
  );


  openCreateForm(): void {

    this.showForm.set(true);

    setTimeout(() => {
      this.zoneForm()?.reset();
    });

  }


  editZone(
    zone: ZonePlan
  ): void {

    this.showForm.set(true);

    setTimeout(() => {
      this.zoneForm()?.edit(zone);
    });

  }


  deleteZone(
    zone: ZonePlan
  ): void {

    this.zonePlanService
      .remove(zone.id)
      .subscribe();

  }


  onSaved(): void {
    this.showForm.set(false);
  }


  onCancelled(): void {
    this.showForm.set(false);
  }
}