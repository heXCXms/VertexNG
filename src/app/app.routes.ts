import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./component/all/all.component').then(c => c.AllComponent),
    title: 'Components | PrimeNG Design System'
  },
  {
    path: 'test',
    loadComponent: () => import('./component/test/test.component').then(c => c.TestComponent),
    title: 'Playground | PrimeNG Design System'
  },
  {path: '**', redirectTo: ''}
];
