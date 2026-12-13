import { Routes } from '@angular/router';
import { guestGuard, roleGuard } from './core/guards/auth.guard';
import { FestivalDetailComponent } from './features/festivals/pages/festival-detail/festival-detail';
import { FestivalFormComponent } from './features/festivals/pages/festival-form/festival-form';
import { FestivalListComponent } from './features/festivals/pages/festival-list/festival-list';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'festivals',
    pathMatch: 'full',
  },
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () =>
      import('./features/auth/pages/login/login').then((m) => m.Login),
  },
  {
    path: 'festivals',
    component: FestivalListComponent,
  },
  {
    path: 'festivals/new',
    canActivate: [roleGuard(5)],
    component: FestivalFormComponent,
  },
  {
    path: 'festivals/:id',
    component: FestivalDetailComponent,
  },
  {
    path: 'festivals/:id/edit',
    canActivate: [roleGuard(5)],
    component: FestivalFormComponent,
  },
];