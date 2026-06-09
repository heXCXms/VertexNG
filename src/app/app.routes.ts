import { Routes } from '@angular/router';
import {AllComponent} from './component/all/all.component';

export const routes: Routes = [
  { path: '', component: AllComponent },
  {
    path: 'test',
    loadComponent: () => import('./component/test/test.component').then(c => c.TestComponent),
  },
];
