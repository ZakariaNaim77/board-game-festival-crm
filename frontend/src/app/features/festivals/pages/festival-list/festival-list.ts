import {
  Component,
  inject,
  signal,
  computed
} from '@angular/core';
import { Router } from '@angular/router';

import { AuthService } from '../../../../core/services/auth.service';
import { FestivalService } from '../../data-access/festival';
import { ZonePlanService } from '../../data-access/zone-plan';
import { ZoneTarifaireService } from '../../data-access/zone-tarifaire';
import { FestivalCardComponent } from '../../components/festival-card/festival-card';
import { PageHeaderComponent } from '../../../../shared/components/page-header/page-header';

import {
  Festival,
  getAvailableTablesForFestival
} from '../../models/festival.model';


@Component({
  imports: [ FestivalCardComponent, PageHeaderComponent],
  selector: 'app-festival-list',
  styleUrl: './festival-list.css',
  templateUrl: './festival-list.html',
})
export class FestivalListComponent {

  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);

  readonly festivalService =
    inject(FestivalService);

  readonly zonePlanService =
    inject(ZonePlanService);

  readonly zoneTarifaireService =
    inject(ZoneTarifaireService);

  readonly selectedIds =
    signal<number[]>([]);

  readonly canManage = computed(
    () => this.authService.hasLevel(5)
  );


  readonly selectedCount = computed(
    () => this.selectedIds().length
  );

  readonly canViewDetails = computed(
    () => this.selectedIds().length === 1
  );


  readonly canEdit = computed(
    () => this.selectedIds().length === 1
  );


  readonly canDelete = computed(
    () => this.selectedIds().length > 0
  );


  constructor() {
    this.festivalService.load();
    this.zonePlanService.load();

    if (this.authService.isAuthenticated()) {
      this.zoneTarifaireService.load();
    } else {
      this.zoneTarifaireService.clear();
    }
  }

  availableTablesForFestival(festivalId: number): number | null {
    if (
      !this.authService.isAuthenticated() ||
      this.zonePlanService.loading() ||
      this.zonePlanService.error() ||
      this.zoneTarifaireService.loading() ||
      this.zoneTarifaireService.error()
    ) {
      return null;
    }

    return getAvailableTablesForFestival(
      festivalId,
      this.zoneTarifaireService.zones(),
      this.zonePlanService.zones()
    );
  }


  toggleSelection(
    festival: Festival
  ): void {

    this.selectedIds.update(ids =>

      ids.includes(festival.id)

        ? ids.filter(
            id => id !== festival.id
          )

        : [
            ...ids,
            festival.id
          ]

    );
  }


  isSelected(
    id: number
  ): boolean {

    return this.selectedIds()
      .includes(id);
  }


  clearSelection(): void {
    this.selectedIds.set([]);
  }


  deleteFestival(
    festival: Festival
  ): void {

    this.festivalService.remove(
      festival.id
    ).subscribe({
      next: () => {
        this.selectedIds.update(
          ids =>
            ids.filter(
              id => id !== festival.id
            )
        );
      },
      error: () => {}
    });
  }


  deleteSelected(): void {

    const idsToDelete = [...this.selectedIds()];

    idsToDelete
      .forEach(id => {
        this.festivalService.remove(id).subscribe({
          next: () => {
            this.selectedIds.update(
              ids =>
                ids.filter(
                  selectedId => selectedId !== id
                )
            );
          },
          error: () => {}
        });
      });
  }


  editFestival(festival: Festival): void {
    this.router.navigate([
      '/festivals',
      festival.id,
      'edit'
    ]);
  }



  editSelected(): void {

    const ids =
      this.selectedIds();

    if (ids.length !== 1) {
      return;
    }

    const festival =
      this.festivalService
        .findById(ids[0]);

    if (festival) {
      this.editFestival(festival);
    }
  }

  addFestival(): void {
    this.router.navigate([
      '/festivals',
      'new'
    ]);
  }

  viewSelectedDetails(): void {

    const ids = this.selectedIds();

    if (ids.length !== 1) {
      return;
    }

    this.router.navigate([
      '/festivals',
      ids[0]
    ]);
  }
}