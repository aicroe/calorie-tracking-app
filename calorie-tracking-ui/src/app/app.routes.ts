import { Routes } from '@angular/router';

import { userResolver } from './core/resolvers/user-resolver';
import { unauthGuard } from './core/guards/unauth-guard';
import { Enter } from './enter/enter';
import { AppLayout } from './app-layout/app-layout';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'enter' },
  {
    path: 'enter',
    component: Enter,
    canActivate: [unauthGuard],
  },
  {
    path: '',
    component: AppLayout,
    resolve: {
      user: userResolver,
    },
    children: [
      {
        path: 'food-entries',
        loadComponent: () =>
          import('./food-entries/food-entries').then(
            (m) => m.FoodEntries,
          ),
      },
      {
        path: 'report',
        loadComponent: () =>
          import('./report/report').then((m) => m.Report),
      },
    ],
  },
];
