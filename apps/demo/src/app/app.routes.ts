import { Routes } from '@angular/router';

const newComponentRoutes: Routes = [
  ['forms/segmented-control','Segmented Control'],['forms/rating','Rating'],['forms/signature','Signature'],['forms/date-time-range','Date Time Range'],['forms/transfer-list','Transfer List'],
  ['data-display/badge','Badge'],['data-display/empty-state','Empty State'],['data-display/list','List'],['data-display/tree','Tree'],
  ['feedback/spinner','Spinner'],['feedback/loading-overlay','Loading Overlay'],['feedback/inline-banner','Inline Banner'],
  ['navigation/breadcrumb','Breadcrumb'],['navigation/paginator','Paginator'],['layout/accordion','Accordion'],['overlays/tooltip','Tooltip'],['overlays/confirm','Confirm']
].map(([path,title]) => ({
  path: `components/${path}`,
  loadComponent: () => import('./component/examples/new-components/new-components-examples.component').then(c => c.NewComponentsExamplesComponent),
  title: `${title} | VertexNG Design System`
}));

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
        title: 'Overview | VertexNG Design System'
      },
      {
        path: 'components/actions/button',
        loadComponent: () => import('./component/examples/actions/button-examples.component').then(c => c.ButtonExamplesComponent),
        title: 'Button | VertexNG Design System'
      },
      {
        path: 'components/actions/split-button',
        loadComponent: () => import('./component/examples/actions/split-button-examples.component').then(c => c.SplitButtonExamplesComponent),
        title: 'Split Button | VertexNG Design System'
      },
      {
        path: 'components/forms/input',
        loadComponent: () => import('./component/examples/forms/text-inputs-examples.component').then(c => c.TextInputsExamplesComponent),
        title: 'Input | VertexNG Design System'
      },
      {
        path: 'components/forms/key-filter',
        loadComponent: () => import('./component/examples/forms/text-inputs-examples.component').then(c => c.TextInputsExamplesComponent),
        title: 'Key Filter | VertexNG Design System'
      },
      {
        path: 'components/forms/mask',
        loadComponent: () => import('./component/examples/forms/text-inputs-examples.component').then(c => c.TextInputsExamplesComponent),
        title: 'Input Mask | VertexNG Design System'
      },
      {
        path: 'components/forms/phone-input',
        loadComponent: () => import('./component/examples/forms/phone-input-examples.component').then(c => c.PhoneInputExamplesComponent),
        title: 'Phone Input | VertexNG Design System'
      },
      {
        path: 'components/forms/otp',
        loadComponent: () => import('./component/examples/forms/text-inputs-examples.component').then(c => c.TextInputsExamplesComponent),
        title: 'OTP | VertexNG Design System'
      },
      {
        path: 'components/forms/number',
        loadComponent: () => import('./component/examples/forms/number-password-examples.component').then(c => c.NumberPasswordExamplesComponent),
        title: 'Number | VertexNG Design System'
      },
      {
        path: 'components/forms/password',
        loadComponent: () => import('./component/examples/forms/number-password-examples.component').then(c => c.NumberPasswordExamplesComponent),
        title: 'Password | VertexNG Design System'
      },
      {
        path: 'components/forms/select',
        loadComponent: () => import('./component/examples/forms/selects-examples.component').then(c => c.SelectsExamplesComponent),
        title: 'Select | VertexNG Design System'
      },
      {
        path: 'components/forms/dropdown',
        loadComponent: () => import('./component/examples/forms/selects-examples.component').then(c => c.SelectsExamplesComponent),
        title: 'Dropdown | VertexNG Design System'
      },
      {
        path: 'components/forms/multi-select',
        loadComponent: () => import('./component/examples/forms/selects-examples.component').then(c => c.SelectsExamplesComponent),
        title: 'Multi Select | VertexNG Design System'
      },
      {
        path: 'components/forms/tree-select',
        loadComponent: () => import('./component/examples/forms/selects-examples.component').then(c => c.SelectsExamplesComponent),
        title: 'Tree Select | VertexNG Design System'
      },
      {
        path: 'components/forms/autocomplete',
        loadComponent: () => import('./component/examples/forms/autocomplete-examples.component').then(c => c.AutocompleteExamplesComponent),
        title: 'Autocomplete | VertexNG Design System'
      },
      {
        path: 'components/forms/checkbox',
        loadComponent: () => import('./component/examples/forms/choice-controls-examples.component').then(c => c.ChoiceControlsExamplesComponent),
        title: 'Checkbox | VertexNG Design System'
      },
      {
        path: 'components/forms/radio',
        loadComponent: () => import('./component/examples/forms/choice-controls-examples.component').then(c => c.ChoiceControlsExamplesComponent),
        title: 'Radio | VertexNG Design System'
      },
      {
        path: 'components/forms/toggle',
        loadComponent: () => import('./component/examples/forms/choice-controls-examples.component').then(c => c.ChoiceControlsExamplesComponent),
        title: 'Toggle | VertexNG Design System'
      },
      {
        path: 'components/forms/slider',
        loadComponent: () => import('./component/examples/forms/choice-controls-examples.component').then(c => c.ChoiceControlsExamplesComponent),
        title: 'Slider | VertexNG Design System'
      },
      {
        path: 'components/forms/datepicker',
        loadComponent: () => import('./component/examples/forms/date-time-examples.component').then(c => c.DateTimeExamplesComponent),
        title: 'Datepicker | VertexNG Design System'
      },
      {
        path: 'components/forms/date-range',
        loadComponent: () => import('./component/examples/forms/advanced-form-examples.component').then(c => c.AdvancedFormExamplesComponent),
        title: 'Date Range | VertexNG Design System'
      },
      {
        path: 'components/forms/color-picker',
        loadComponent: () => import('./component/examples/forms/advanced-form-examples.component').then(c => c.AdvancedFormExamplesComponent),
        title: 'Color Picker | VertexNG Design System'
      },
      {
        path: 'components/forms/select-search',
        loadComponent: () => import('./component/examples/forms/advanced-form-examples.component').then(c => c.AdvancedFormExamplesComponent),
        title: 'Select Search | VertexNG Design System'
      },
      {
        path: 'components/forms/time-picker',
        loadComponent: () => import('./component/examples/forms/date-time-examples.component').then(c => c.DateTimeExamplesComponent),
        title: 'Time Picker | VertexNG Design System'
      },
      {
        path: 'components/forms/textarea',
        loadComponent: () => import('./component/examples/forms/textarea-editor-examples.component').then(c => c.TextareaEditorExamplesComponent),
        title: 'Textarea | VertexNG Design System'
      },
      {
        path: 'components/forms/editor',
        loadComponent: () => import('./component/examples/forms/textarea-editor-examples.component').then(c => c.TextareaEditorExamplesComponent),
        title: 'Editor | VertexNG Design System'
      },
      {
        path: 'components/forms/file-upload',
        loadComponent: () => import('./component/examples/forms/file-upload-examples.component').then(c => c.FileUploadExamplesComponent),
        title: 'File Upload | VertexNG Design System'
      },
      {
        path: 'components/forms/filter',
        loadComponent: () => import('./component/examples/forms/filter-examples.component').then(c => c.FilterExamplesComponent),
        title: 'Filter | VertexNG Design System'
      },
      {
        path: 'components/data-display/icon',
        loadComponent: () => import('./component/examples/data-display/avatar-chips-examples.component').then(c => c.AvatarChipsExamplesComponent),
        title: 'Icon | VertexNG Design System'
      },
      {
        path: 'components/data-display/image',
        loadComponent: () => import('./component/examples/data-display/avatar-chips-examples.component').then(c => c.AvatarChipsExamplesComponent),
        title: 'Image | VertexNG Design System'
      },
      {
        path: 'components/data-display/gallery',
        loadComponent: () => import('./component/examples/data-display/avatar-chips-examples.component').then(c => c.AvatarChipsExamplesComponent),
        title: 'Gallery | VertexNG Design System'
      },
      {
        path: 'components/data-display/avatar',
        loadComponent: () => import('./component/examples/data-display/avatar-chips-examples.component').then(c => c.AvatarChipsExamplesComponent),
        title: 'Avatar | VertexNG Design System'
      },
      {
        path: 'components/data-display/chip',
        loadComponent: () => import('./component/examples/data-display/avatar-chips-examples.component').then(c => c.AvatarChipsExamplesComponent),
        title: 'Chip | VertexNG Design System'
      },
      {
        path: 'components/data-display/table',
        loadComponent: () => import('./component/examples/data-display/table-examples.component').then(c => c.TableExamplesComponent),
        title: 'Table | VertexNG Design System'
      },
      {
        path: 'components/feedback/message',
        loadComponent: () => import('./component/examples/feedback/feedback-examples.component').then(c => c.FeedbackExamplesComponent),
        title: 'Message | VertexNG Design System'
      },
      {
        path: 'components/feedback/toast',
        loadComponent: () => import('./component/examples/feedback/feedback-examples.component').then(c => c.FeedbackExamplesComponent),
        title: 'Toast | VertexNG Design System'
      },
      {
        path: 'components/feedback/progress-bar',
        loadComponent: () => import('./component/examples/feedback/feedback-examples.component').then(c => c.FeedbackExamplesComponent),
        title: 'Progress Bar | VertexNG Design System'
      },
      {
        path: 'components/feedback/skeleton',
        loadComponent: () => import('./component/examples/feedback/feedback-examples.component').then(c => c.FeedbackExamplesComponent),
        title: 'Skeleton | VertexNG Design System'
      },
      {
        path: 'components/layout/structure',
        loadComponent: () => import('./component/examples/layout/layout-examples.component').then(c => c.LayoutExamplesComponent),
        title: 'Layout | VertexNG Design System'
      },
      {
        path: 'components/overlays/menu',
        loadComponent: () => import('./component/examples/overlays/overlays-examples.component').then(c => c.OverlaysExamplesComponent),
        title: 'Menu | VertexNG Design System'
      },
      {
        path: 'components/overlays/dialog',
        loadComponent: () => import('./component/examples/overlays/overlays-examples.component').then(c => c.OverlaysExamplesComponent),
        title: 'Dialog | VertexNG Design System'
      },
      {
        path: 'components/overlays/popover',
        loadComponent: () => import('./component/examples/overlays/overlays-examples.component').then(c => c.OverlaysExamplesComponent),
        title: 'Popover | VertexNG Design System'
      },
      {
        path: 'components/overlays/drawer',
        loadComponent: () => import('./component/examples/overlays/overlays-examples.component').then(c => c.OverlaysExamplesComponent),
        title: 'Drawer | VertexNG Design System'
      },
      ...newComponentRoutes,
      { path: 'components/forms/text-inputs', redirectTo: 'components/forms/input' },
      { path: 'components/forms/number-password', redirectTo: 'components/forms/number' },
      { path: 'components/forms/selects', redirectTo: 'components/forms/select' },
      { path: 'components/forms/choice-controls', redirectTo: 'components/forms/checkbox' },
      { path: 'components/forms/date-time', redirectTo: 'components/forms/datepicker' },
      { path: 'components/forms/textarea-editor', redirectTo: 'components/forms/textarea' },
      { path: 'components/data-display/avatar-chips', redirectTo: 'components/data-display/icon' },
      { path: 'components/feedback/status', redirectTo: 'components/feedback/message' },
      { path: 'components/overlays/basic', redirectTo: 'components/overlays/menu' }
    ]
  },
  { path: 'legacy', redirectTo: 'design-system/overview' },
  { path: 'docs', redirectTo: 'design-system/overview' },
  { path: 'component/:componentId', redirectTo: 'design-system/overview' },
  { path: '**', redirectTo: 'design-system/overview' }
];

