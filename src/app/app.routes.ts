import { Routes } from '@angular/router';
import {AllComponent} from './component/all/all.component';

export const routes: Routes = [
  {path: '', component: AllComponent, title: 'Components | PrimeNG Design System'},
  {
    path: 'test',
    loadComponent: () => import('./component/test/test.component').then(c => c.TestComponent),
    title: 'Playground | PrimeNG Design System'
  },
  {path: '**', redirectTo: ''}
];
