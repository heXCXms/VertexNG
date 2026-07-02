import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'component/ui-button',
    pathMatch: 'full'
  },
  {
    path: 'component/:componentId',
    loadComponent: () => import('./component/docs/docs.component').then(c => c.DocsComponent),
    title: 'Design System Docs | Angular Signal Form Design System'
  },
  {
    path: 'legacy',
    loadComponent: () => import('./component/all/all.component').then(c => c.AllComponent),
    title: 'Legacy Components | Angular Signal Form Design System'
  },
  {
    path: 'test',
    loadComponent: () => import('./component/test/test.component').then(c => c.TestComponent),
    title: 'Playground | Angular Signal Form Design System'
  },
  {path: 'docs', redirectTo: 'component/ui-button'},
  {path: '**', redirectTo: 'component/ui-button'}
];

