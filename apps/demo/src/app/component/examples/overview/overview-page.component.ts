import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DocsPageCodeExample, DocsPageComponent, DocsPageSection, DocsPageStat } from '../docs-page/docs-page.component';

@Component({
  selector: 'app-overview-page',
  standalone: true,
  imports: [DocsPageComponent, RouterLink],
  template: `
    <app-docs-page
      title="VertexNG Overview"
      description="A routed reference workspace for production-ready Angular Material wrappers that integrate with Signal Forms and scale across enterprise screens."
      [sections]="sections"
      [stats]="stats"
      [codeExamples]="codeExamples"
    >
      <section id="purpose" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Overview</span>
          <h2>Design System Contract</h2>
          <p>Each wrapper keeps the existing Signal Forms architecture, uses Angular Material where it fits, and exposes a compact API for the states and variants used repeatedly in enterprise forms and workflows.</p>
        </div>

        <div class="example-grid">
          @for (principle of principles; track principle.title) {
            <article class="example-card overview-card">
              <span class="overview-card__eyebrow">{{ principle.kicker }}</span>
              <strong>{{ principle.title }}</strong>
              <p>{{ principle.description }}</p>
            </article>
          }
        </div>
      </section>

      <section id="component-map" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Coverage</span>
          <h2>Component Map</h2>
          <p>Open each focused page to review supported variants, sizes, state handling, validation examples, responsive behavior, and practical integration patterns.</p>
        </div>

        <div class="example-grid">
          @for (group of componentGroups; track group.title) {
            <a class="example-card docs-link-card coverage-card" [routerLink]="group.route">
              <span class="coverage-card__meta">{{ group.kicker }}</span>
              <strong>{{ group.title }}</strong>
              <span>{{ group.description }}</span>
              <span class="coverage-card__components">{{ group.components }}</span>
            </a>
          }
        </div>
      </section>

      <section id="quality-gates" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Production Readiness</span>
          <h2>Quality Gates</h2>
          <p>Every component page is treated as a contract test for API consistency, visual states, accessibility, form integration, and interaction behavior before the component is considered reusable.</p>
        </div>

        <div class="example-grid">
          @for (gate of qualityGates; track gate.title) {
            <article class="example-card overview-card">
              <span class="overview-card__eyebrow">{{ gate.kicker }}</span>
              <strong>{{ gate.title }}</strong>
              <p>{{ gate.description }}</p>
            </article>
          }
        </div>
      </section>

      <section id="routing" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Routing</span>
          <h2>Lazy Component Pages</h2>
          <p>Every sidebar component link navigates to a dedicated route under <code>/design-system/components</code>, and each page owns its center content plus the right-side section index.</p>
        </div>

        <div class="example-card">
          <div class="route-list">
            @for (route of referenceRoutes; track route) {
              <span>{{ route }}</span>
            }
          </div>
        </div>
      </section>
    </app-docs-page>
  `,
  styles: [`
    .overview-card {
      display: grid;
      gap: 0.55rem;
      padding: 1.5rem;
    }

    .overview-card__eyebrow,
    .coverage-card__meta,
    .coverage-card__components {
      color: var(--ds-text-muted);
      font-size: 0.75rem;
      font-weight: 650;
      letter-spacing: 0;
      text-transform: uppercase;
    }

    .overview-card strong,
    .coverage-card strong {
      color: var(--ds-text);
      font-size: 1rem;
      font-weight: 650;
      line-height: 1.35;
    }

    .overview-card p {
      margin: 0;
      color: var(--ds-text-muted);
      font-size: 0.875rem;
      line-height: 1.6;
    }

    .coverage-card {
      min-height: 11rem;
      align-content: start;
    }

    .coverage-card__components {
      margin-top: 0.25rem;
      color: var(--ds-primary);
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OverviewPageComponent {
  protected readonly sections: DocsPageSection[] = [
    { id: 'purpose', label: 'Purpose' },
    { id: 'component-map', label: 'Component Map' },
    { id: 'quality-gates', label: 'Quality Gates' },
    { id: 'routing', label: 'Routing' },
  ];

  protected readonly stats: DocsPageStat[] = [
    { value: '16', label: 'QA Routes' },
    { value: 'Signal', label: 'Forms' },
    { value: 'Material', label: 'Foundation' }
  ];

  protected readonly codeExamples: DocsPageCodeExample[] = [
    {
      title: 'Routed Component Pages',
      description: 'Add focused showcase routes so each component has one owned QA surface and one developer reference page.',
      language: 'TypeScript',
      code: `export const routes: Routes = [
  {
    path: 'design-system',
    children: [
      {
        path: 'components/forms/text-inputs',
        loadComponent: () =>
          import('./component/examples/forms/text-inputs-examples.component')
            .then(component => component.TextInputsExamplesComponent),
        title: 'Text Inputs | VertexNG Design System'
      }
    ]
  }
];`
    },
    {
      title: 'Signal Forms Wrapper Usage',
      description: 'Wrappers receive signal form fields directly and keep validation in the form schema.',
      language: 'Angular',
      code: `protected readonly model = signal({
  name: '',
  email: ''
});

protected readonly demoForm = form(this.model, path => {
  required(path.name, { message: 'Name is required' });
  pattern(path.email, /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/, {
    message: 'Enter a valid email address'
  });
});

<ui-input
  [control]="demoForm.name"
  [showClear]="true"
  label="Full Name"
  autocomplete="name"
/>`
    },
    {
      title: 'Shared Data Mappers',
      description: 'Normalize application data once, then pass stable option models into wrappers.',
      language: 'TypeScript',
      code: `protected readonly countryOptions = countries.map(country =>
  DesignSystem.toSelect(country, {
    label: item => item.name,
    value: item => item.code,
    icon: item => item.flagIcon,
    disabled: item => item.archived
  })
);

protected readonly tableColumns = DesignSystem.toTable([
  { field: 'name', header: 'Name', sortable: true },
  { field: 'status', header: 'Status', filterable: true },
  { field: 'updatedAt', header: 'Updated', type: 'date' }
]);`
    }
  ];

  protected readonly principles = [
    {
      kicker: 'Architecture',
      title: 'Preserve the existing form model',
      description: 'Wrappers continue to bind through Signal Forms and expose predictable component inputs instead of replacing the application form architecture.'
    },
    {
      kicker: 'Experience',
      title: 'Show every meaningful state',
      description: 'Examples cover disabled, readonly, loading, required, validation, focus, hover, empty, and selected states where they apply.'
    },
    {
      kicker: 'Scale',
      title: 'Keep APIs small and reusable',
      description: 'The surface area favors common enterprise configuration over one-off options so components remain maintainable across many modules.'
    },
    {
      kicker: 'Validation',
      title: 'Test in the routed workbench',
      description: 'Each route acts as a focused QA page for visual review, keyboard behavior, events, accessibility metadata, and responsive layout.'
    }
  ];

  protected readonly componentGroups = [
    {
      kicker: 'Actions',
      title: 'Buttons and Split Commands',
      description: 'Severity, icon, loading, disabled, outlined, text, rounded, and menu-backed command patterns.',
      components: 'Button, Split Button',
      route: '/design-system/components/actions/button'
    },
    {
      kicker: 'Forms',
      title: 'Input and Selection Controls',
      description: 'Text, number, password, select, autocomplete, checkbox, radio, toggle, slider, date, time, textarea, editor, and file upload wrappers.',
      components: 'Text Inputs, Number, Password, Selects, Autocomplete, Choice Controls, Date & Time, Textarea & Editor, File Upload',
      route: '/design-system/components/forms/text-inputs'
    },
    {
      kicker: 'Data Display',
      title: 'Tables, Media, Identity, and Chips',
      description: 'High-density tables, virtual scrolling, previews, gallery states, avatars, tags, and removable chips.',
      components: 'Table, Media, Gallery & Chips',
      route: '/design-system/components/data-display/table'
    },
    {
      kicker: 'Feedback',
      title: 'Status and Loading Feedback',
      description: 'Messages, toasts, progress indicators, clamped values, indeterminate state, and skeleton loading layouts.',
      components: 'Message, Progress, Skeleton',
      route: '/design-system/components/feedback/status'
    },
    {
      kicker: 'Layout',
      title: 'Structure and Navigation Surfaces',
      description: 'Cards, dividers, tabs, stepper flows, splitters, menus, dialogs, popovers, and drawers.',
      components: 'Layout, Overlays',
      route: '/design-system/components/layout/structure'
    }
  ];

  protected readonly qualityGates = [
    {
      kicker: 'API',
      title: 'Consistent naming and defaults',
      description: 'Inputs, outputs, and two-way bindings should read consistently across wrappers and default to practical enterprise behavior.'
    },
    {
      kicker: 'A11y',
      title: 'Keyboard and screen-reader contracts',
      description: 'Controls expose roles, labels, descriptions, disabled states, focus management, and keyboard handling through the underlying Material foundation or wrapper logic.'
    },
    {
      kicker: 'States',
      title: 'Visible state coverage',
      description: 'The showcase includes normal, hoverable, focused, invalid, loading, empty, disabled, readonly, selected, and destructive states where relevant.'
    },
    {
      kicker: 'QA',
      title: 'Route-by-route verification',
      description: 'Chrome testing confirms interactions, validation, overlays, responsive constraints, console cleanliness, and horizontal overflow for each affected page.'
    }
  ];

  protected readonly referenceRoutes = [
    '/design-system/overview',
    '/design-system/components/actions/button',
    '/design-system/components/actions/split-button',
    '/design-system/components/forms/text-inputs',
    '/design-system/components/forms/number-password',
    '/design-system/components/forms/selects',
    '/design-system/components/forms/autocomplete',
    '/design-system/components/forms/choice-controls',
    '/design-system/components/forms/date-time',
    '/design-system/components/forms/textarea-editor',
    '/design-system/components/forms/file-upload',
    '/design-system/components/data-display/avatar-chips',
    '/design-system/components/data-display/table',
    '/design-system/components/feedback/status',
    '/design-system/components/layout/structure',
    '/design-system/components/overlays/basic'
  ];
}
