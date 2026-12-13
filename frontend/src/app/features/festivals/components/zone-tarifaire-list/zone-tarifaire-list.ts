import {
  Component,
  computed,
  inject,
  input,
  signal,
  viewChild
} from '@angular/core';

import {
  ZoneTarifaireService
} from '../../data-access/zone-tarifaire';

import {
  ZoneTarifaire
} from '../../models/zone-tarifaire.model';

import {
  ZoneTarifaireFormComponent
} from '../zone-tarifaire-form/zone-tarifaire-form';


@Component({
  selector: 'app-zone-tarifaire-list',

  imports: [
    ZoneTarifaireFormComponent
  ],

  templateUrl: './zone-tarifaire-list.html',
  styleUrl: './zone-tarifaire-list.css',
})
export class ZoneTarifaireListComponent {

  readonly festivalId =
    input.required<number>();

  readonly canManage =
    input(false);


  readonly zoneTarifaireService =
    inject(ZoneTarifaireService);


  readonly showForm =
    signal(false);


  readonly zoneForm =
    viewChild(ZoneTarifaireFormComponent);


  readonly zones = computed(
    () =>
      this.zoneTarifaireService
        .zones()
        .filter(
          zone =>
            zone.festival_id ===
            this.festivalId()
        )
  );


  openCreateForm(): void {

    this.showForm.set(true);

    // si le formulaire avait été utilisé
    // auparavant pour une modification
    setTimeout(() => {
      this.zoneForm()?.reset();
    });

  }


  editZone(
    zone: ZoneTarifaire
  ): void {

    this.showForm.set(true);

    setTimeout(() => {
      this.zoneForm()?.edit(zone);
    });

  }


  deleteZone(
    zone: ZoneTarifaire
  ): void {

    this.zoneTarifaireService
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