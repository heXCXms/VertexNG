import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DocsPageComponent, DocsPageSection, DocsPageStat } from '../docs-page/docs-page.component';

@Component({
  selector: 'app-overview-page',
  standalone: true,
  imports: [DocsPageComponent, RouterLink],
  template: `
    <app-docs-page
      title="Design System Overview"
      description="A routed workbench for reviewing Material-backed wrappers one component at a time. Use the component menu to open focused examples instead of loading every showcase on the overview page."
      [sections]="sections"
      [stats]="stats"
    >
      <section id="purpose" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Overview</span>
          <h2>Purpose</h2>
          <p>The overview is intentionally light. It explains the workbench structure and leaves component variants to their own lazy-loaded pages.</p>
        </div>

        <div class="example-grid">
          <a class="example-card docs-link-card" routerLink="/design-system/components/actions/button">
            <strong>Actions</strong>
            <span>Buttons and split commands with severity, loading, icon, and disabled states.</span>
          </a>
          <a class="example-card docs-link-card" routerLink="/design-system/components/forms/text-inputs">
            <strong>Forms</strong>
            <span>Signal-form backed wrappers for inputs, selection, choice, date, and rich text fields.</span>
          </a>
          <a class="example-card docs-link-card" routerLink="/design-system/components/data-display/table">
            <strong>Data Display</strong>
            <span>Tables, identity, tags, and high-density preview surfaces.</span>
          </a>
          <a class="example-card docs-link-card" routerLink="/design-system/components/feedback/status">
            <strong>Feedback</strong>
            <span>Messages, loading progress, and skeleton states.</span>
          </a>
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
            <span>/design-system/overview</span>
            <span>/design-system/components/actions/button</span>
            <span>/design-system/components/forms/selects</span>
            <span>/design-system/components/data-display/table</span>
          </div>
        </div>
      </section>

      <section id="guidelines" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Guidelines</span>
          <h2>Review Flow</h2>
          <p>Use the left sidebar for component navigation, the center panel for variants, and the right rail for page-local sections.</p>
        </div>
      </section>
    </app-docs-page>
  `,
  changeDetection: ChangeDetectionStrategy.Eager
})
export class OverviewPageComponent {
  protected readonly sections: DocsPageSection[] = [
    { id: 'purpose', label: 'Purpose' },
    { id: 'routing', label: 'Routing' },
    { id: 'guidelines', label: 'Guidelines' }
  ];

  protected readonly stats: DocsPageStat[] = [
    { value: 'Lazy', label: 'Routes' },
    { value: 'Focused', label: 'Examples' },
    { value: 'Shared', label: 'Shell' }
  ];
}
