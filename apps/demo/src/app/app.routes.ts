import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'design-system/overview',
    pathMatch: 'full'
  },
  {
    path: 'design-system',
    loadComponent: () => import('./component/all/all.component').then(c => c.AllComponent),
    children: [
      {
        path: '',
        redirectTo: 'overview',
        pathMatch: 'full'
      },
      {
        path: 'overview',
        loadComponent: () => import('./component/examples/overview/overview-page.component').then(c => c.OverviewPageComponent),
        title: 'Overview | Angular Signal Form Design System'
      },
      {
        path: 'components/actions/button',
        loadComponent: () => import('./component/examples/actions/button-examples.component').then(c => c.ButtonExamplesComponent),
        title: 'Button | Angular Signal Form Design System'
      },
      {
        path: 'components/actions/split-button',
        loadComponent: () => import('./component/examples/actions/split-button-examples.component').then(c => c.SplitButtonExamplesComponent),
        title: 'Split Button | Angular Signal Form Design System'
      },
      {
        path: 'components/forms/text-inputs',
        loadComponent: () => import('./component/examples/forms/text-inputs-examples.component').then(c => c.TextInputsExamplesComponent),
        title: 'Text Inputs | Angular Signal Form Design System'
      },
      {
        path: 'components/forms/number-password',
        loadComponent: () => import('./component/examples/forms/number-password-examples.component').then(c => c.NumberPasswordExamplesComponent),
        title: 'Number & Password | Angular Signal Form Design System'
      },
      {
        path: 'components/forms/selects',
        loadComponent: () => import('./component/examples/forms/selects-examples.component').then(c => c.SelectsExamplesComponent),
        title: 'Selects | Angular Signal Form Design System'
      },
      {
        path: 'components/forms/autocomplete',
        loadComponent: () => import('./component/examples/forms/autocomplete-examples.component').then(c => c.AutocompleteExamplesComponent),
        title: 'Autocomplete | Angular Signal Form Design System'
      },
      {
        path: 'components/forms/choice-controls',
        loadComponent: () => import('./component/examples/forms/choice-controls-examples.component').then(c => c.ChoiceControlsExamplesComponent),
        title: 'Choice Controls | Angular Signal Form Design System'
      },
      {
        path: 'components/forms/date-time',
        loadComponent: () => import('./component/examples/forms/date-time-examples.component').then(c => c.DateTimeExamplesComponent),
        title: 'Date & Time | Angular Signal Form Design System'
      },
      {
        path: 'components/forms/textarea-editor',
        loadComponent: () => import('./component/examples/forms/textarea-editor-examples.component').then(c => c.TextareaEditorExamplesComponent),
        title: 'Textarea & Editor | Angular Signal Form Design System'
      },
      {
        path: 'components/data-display/avatar-chips',
        loadComponent: () => import('./component/examples/data-display/avatar-chips-examples.component').then(c => c.AvatarChipsExamplesComponent),
        title: 'Avatar & Chips | Angular Signal Form Design System'
      },
      {
        path: 'components/data-display/table',
        loadComponent: () => import('./component/examples/data-display/table-examples.component').then(c => c.TableExamplesComponent),
        title: 'Table | Angular Signal Form Design System'
      },
      {
        path: 'components/feedback/status',
        loadComponent: () => import('./component/examples/feedback/feedback-examples.component').then(c => c.FeedbackExamplesComponent),
        title: 'Feedback | Angular Signal Form Design System'
      },
      {
        path: 'components/layout/structure',
        loadComponent: () => import('./component/examples/layout/layout-examples.component').then(c => c.LayoutExamplesComponent),
        title: 'Layout | Angular Signal Form Design System'
      },
      {
        path: 'components/overlays/basic',
        loadComponent: () => import('./component/examples/overlays/overlays-examples.component').then(c => c.OverlaysExamplesComponent),
        title: 'Overlays | Angular Signal Form Design System'
      }
    ]
  },
  {
    path: 'test',
    loadComponent: () => import('./component/test/test.component').then(c => c.TestComponent),
    title: 'Playground | Angular Signal Form Design System'
  },
  { path: 'legacy', redirectTo: 'design-system/overview' },
  { path: 'docs', redirectTo: 'design-system/overview' },
  { path: 'component/:componentId', redirectTo: 'design-system/overview' },
  { path: '**', redirectTo: 'design-system/overview' }
];

