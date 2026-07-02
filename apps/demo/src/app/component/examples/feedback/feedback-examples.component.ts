import { ChangeDetectionStrategy, Component } from '@angular/core';
import { UiMessageComponent } from '@angular-signal-form-design-system/design-system/material/feedback/ui-message/ui-message.component';
import { UiProgressBarComponent } from '@angular-signal-form-design-system/design-system/material/feedback/ui-progress-bar/ui-progress-bar.component';
import { UiSkeletonComponent } from '@angular-signal-form-design-system/design-system/material/feedback/ui-skeleton/ui-skeleton.component';
import { DocsPageComponent, DocsPageSection, DocsPageStat } from '../docs-page/docs-page.component';

@Component({
  selector: 'app-feedback-examples',
  standalone: true,
  imports: [DocsPageComponent, UiMessageComponent, UiProgressBarComponent, UiSkeletonComponent],
  template: `
    <app-docs-page
      kicker="Feedback"
      title="Message, Progress, Skeleton"
      description="Feedback primitives for status, validation context, background work, and loading placeholders."
      [sections]="sections"
      [stats]="stats"
    >
      <section id="messages" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Examples</span>
          <h2>Messages</h2>
          <p>Semantic inline messages for common app states.</p>
        </div>
        <div class="example-card feedback-stack">
          <ui-message severity="success" text="Changes saved successfully." />
          <ui-message severity="info" text="Review the highlighted fields before continuing." />
          <ui-message severity="warn" text="This action may affect active users." />
          <ui-message severity="error" text="Unable to complete the request." />
        </div>
      </section>

      <section id="progress" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Examples</span>
          <h2>Progress</h2>
          <p>Determinate and indeterminate loading states.</p>
        </div>
        <div class="example-card feedback-stack">
          <ui-progress-bar label="Upload" [value]="72" severity="success" />
          <ui-progress-bar label="Syncing" mode="indeterminate" severity="info" />
        </div>
      </section>

      <section id="skeleton" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Examples</span>
          <h2>Skeleton</h2>
          <p>Placeholder shapes for text, card, list, and table previews.</p>
        </div>
        <div class="example-grid">
          <div class="example-card">
            <ui-skeleton variant="text" />
          </div>
          <div class="example-card">
            <ui-skeleton variant="list" />
          </div>
        </div>
      </section>
    </app-docs-page>
  `,
  changeDetection: ChangeDetectionStrategy.Eager
})
export class FeedbackExamplesComponent {
  protected readonly sections: DocsPageSection[] = [
    { id: 'messages', label: 'Messages' },
    { id: 'progress', label: 'Progress' },
    { id: 'skeleton', label: 'Skeleton' }
  ];

  protected readonly stats: DocsPageStat[] = [
    { value: '4', label: 'Severities' },
    { value: '2', label: 'Progress' },
    { value: 'Load', label: 'Skeleton' }
  ];
}
