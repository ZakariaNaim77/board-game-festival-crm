import {
  Component,
  computed,
  inject,
  signal
} from '@angular/core';

import {
  ActivatedRoute,
  Router
} from '@angular/router';

import { AuthService } from '../../../../core/services/auth.service';

import {
  Festival
} from '../../models/festival.model';

import {
  FestivalService
} from '../../data-access/festival';

import {
  ZonePlanService
} from '../../data-access/zone-plan';

import {
  ZoneTarifaireService
} from '../../data-access/zone-tarifaire';

import {
  getAvailableTablesForFestival
} from '../../models/festival.model';

import {
  FestivalCardComponent
} from '../../components/festival-card/festival-card';

import {
  PageHeaderComponent
} from '../../../../shared/components/page-header/page-header';

import {
  ZoneTarifaireListComponent
} from '../../components/zone-tarifaire-list/zone-tarifaire-list';

import {
  ZonePlanListComponent
} from '../../components/zone-plan-list/zone-plan-list';


@Component({
  selector: 'app-festival-detail',

  imports: [
    FestivalCardComponent,
    PageHeaderComponent,
    ZoneTarifaireListComponent,
    ZonePlanListComponent
  ],

  templateUrl: './festival-detail.html',
  styleUrl: './festival-detail.css',
})
export class FestivalDetailComponent {

  private readonly route =
    inject(ActivatedRoute);

  private readonly router =
    inject(Router);

  private readonly authService =
    inject(AuthService);

  readonly festivalService =
    inject(FestivalService);

  readonly zonePlanService =
    inject(ZonePlanService);

  readonly zoneTarifaireService =
    inject(ZoneTarifaireService);


  readonly festival =
    signal<Festival | null>(null);

  readonly loading =
    signal(false);

  readonly error =
    signal<string | null>(null);

  readonly isAuthenticated =
    this.authService.isAuthenticated;

  readonly canManage = computed(
    () => this.authService.hasLevel(5)
  );


  readonly title = computed(
    () =>
      this.festival()?.nom
      ?? 'Festival'
  );

  readonly availableTables = computed(() => {
    const festival = this.festival();

    if (
      !this.isAuthenticated() ||
      !festival ||
      this.zonePlanService.loading() ||
      this.zonePlanService.error() ||
      this.zoneTarifaireService.loading() ||
      this.zoneTarifaireService.error()
    ) {
      return null;
    }

    return getAvailableTablesForFestival(
      festival.id,
      this.zoneTarifaireService.zones(),
      this.zonePlanService.zones()
    );
  });


  constructor() {

    const id =
      Number(
        this.route.snapshot.paramMap.get('id')
      );

    if (
      !Number.isInteger(id) ||
      id <= 0
    ) {

      this.router.navigate([
        '/festivals'
      ]);

      return;
    }

    this.zonePlanService.load();

    if (this.isAuthenticated()) {
      this.zoneTarifaireService.load();
    } else {
      this.zoneTarifaireService.clear();
    }

    this.loadFestival(id);
  }


  private loadFestival(
    id: number
  ): void {

    this.loading.set(true);
    this.error.set(null);

    this.festivalService
      .getById(id)
      .subscribe({

        next: festival => {

          this.festival.set(
            festival
          );

          this.loading.set(false);

        },

        error: () => {

          this.error.set(
            'Impossible de charger le festival.'
          );

          this.loading.set(false);

        }

      });
  }


  edit(): void {

    const festival =
      this.festival();

    if (!festival) {
      return;
    }

    this.router.navigate([
      '/festivals',
      festival.id,
      'edit'
    ]);
  }


  back(): void {

    this.router.navigate([
      '/festivals'
    ]);
  }
}