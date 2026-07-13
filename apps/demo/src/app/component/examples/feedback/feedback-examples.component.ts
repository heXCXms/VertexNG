import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { UiButtonComponent } from '@vertexng/design-system/material/actions/ui-button/ui-button.component';
import { UiMessageComponent } from '@vertexng/design-system/material/feedback/ui-message/ui-message.component';
import { UiProgressBarComponent } from '@vertexng/design-system/material/feedback/ui-progress-bar/ui-progress-bar.component';
import { UiSkeletonComponent } from '@vertexng/design-system/material/feedback/ui-skeleton/ui-skeleton.component';
import { UiToastComponent, UiToastService } from '@vertexng/design-system/material/feedback/ui-toast/ui-toast.component';
import { UiIconComponent } from '@vertexng/design-system/material/data-display/ui-icon/ui-icon.component';
import { DocsPageComponent, DocsPageSection } from '../docs-page/docs-page.component';
import { ExamplePreviewComponent } from '../shared/example-preview.component';
import { ExamplesLayoutComponent } from '../shared/examples-layout.component';
import { UIFeedbackExampleTemplate } from './feedback-example-preview';

@Component({
  selector: 'app-feedback-examples',
  standalone: true,
  imports: [UiIconComponent, DocsPageComponent, UiButtonComponent, UiMessageComponent, UiProgressBarComponent, UiSkeletonComponent, UiToastComponent, ExamplePreviewComponent, ExamplesLayoutComponent],
  template: `
    <ui-toast position="bottom-right" [preventDuplicates]="true" [maxVisible]="4" [newestOnTop]="true">
      <ng-template #headless let-message let-closeFn="closeFn">
        <div class="feedback-toast-demo feedback-toast-demo--{{ message.severity }}">
          <ui-icon [name]="message.icon || 'info'" size="small" styleClass="feedback-toast-demo__icon" />
          <div class="feedback-toast-demo__content">
            <strong>{{ message.summary }}</strong>
            @if (message.detail) {
              <span>{{ message.detail }}</span>
            }
          </div>
          @if (message.closable) {
            <button type="button" class="feedback-toast-demo__close" aria-label="Dismiss notification" (click)="closeFn($event)">
              <ui-icon name="close" size="small" />
            </button>
          }
        </div>
      </ng-template>
    </ui-toast>
    <app-docs-page
      kicker="Feedback"
      [title]="pageTitle()"
      [description]="pageDescription()"
      [sections]="sections()"
    >
      @if (isActive('messages')) {
      <app-examples-layout
        id="messages"
        kicker="Examples"
        title="Messages"
        description="Semantic inline messages for common app states."
      >
        <div summary class="example-preview example-preview--wrap">
          <span class="docs-status-chip">Message state: {{ messageState() }}</span>
        </div>
                <app-example-preview title="Message 1" description="Semantic inline messages for common app states." [htmlCode]="examples.feedback1Item1.html" [tsCode]="examples.feedback1.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-message severity="success" text="Changes saved successfully." />
          </div>
        </app-example-preview>

        <app-example-preview title="Message 2" description="Semantic inline messages for common app states." [htmlCode]="examples.feedback1Item2.html" [tsCode]="examples.feedback1.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-message severity="info" text="Review the highlighted fields before continuing." />
          </div>
        </app-example-preview>

        <app-example-preview title="Message 3" description="Semantic inline messages for common app states." [htmlCode]="examples.feedback1Item3.html" [tsCode]="examples.feedback1.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-message severity="warn" text="This action may affect active users." />
          </div>
        </app-example-preview>

        <app-example-preview title="Message 4" description="Semantic inline messages for common app states." [htmlCode]="examples.feedback1Item4.html" [tsCode]="examples.feedback1.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-message severity="error" text="Unable to complete the request." />
          </div>
        </app-example-preview>

        <app-example-preview title="Message 5" description="Semantic inline messages for common app states." [htmlCode]="examples.feedback1Item5.html" [tsCode]="examples.feedback1.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-message severity="secondary" size="small" text="Secondary context with compact spacing." />
          </div>
        </app-example-preview>

        <app-example-preview title="Message 6" description="Semantic inline messages for common app states." [htmlCode]="examples.feedback1Item6.html" [tsCode]="examples.feedback1.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-message severity="info" role="note" ariaLive="off" text="Static helper copy does not interrupt assistive technology." />
          </div>
        </app-example-preview>
        @if (showContrastMessage()) {
        <app-example-preview title="Contrast" description="Closable high-contrast message." [htmlCode]="examples.contrastMessage.html" [tsCode]="examples.contrastMessage.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-message
              severity="contrast"
              size="large"
              [closable]="true"
              closeAriaLabel="Dismiss contrast announcement"
              text="Closable high-contrast announcement."
              (closed)="onMessageClosed()"
            />
          </div>
        </app-example-preview>
        }
      </app-examples-layout>
      }

      @if (isActive('toast')) {
      <app-examples-layout
        id="toast"
        kicker="Examples"
        title="Toast"
        description="Transient service-driven notifications for user actions."
      >
                <app-example-preview title="Success" description="Transient service-driven notifications for user actions." [htmlCode]="examples.feedback2Item1.html" [tsCode]="examples.feedback2.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button label="Success" variant="success" icon="check" (onClick)="showToast('success')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Info" description="Transient service-driven notifications for user actions." [htmlCode]="examples.feedback2Item2.html" [tsCode]="examples.feedback2.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button label="Info" variant="info" icon="info-circle" (onClick)="showToast('info')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Warning" description="Transient service-driven notifications for user actions." [htmlCode]="examples.feedback2Item3.html" [tsCode]="examples.feedback2.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button label="Warning" variant="warn" icon="exclamation-triangle" (onClick)="showToast('warn')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Error" description="Transient service-driven notifications for user actions." [htmlCode]="examples.feedback2Item4.html" [tsCode]="examples.feedback2.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button label="Error" variant="danger" icon="times-circle" (onClick)="showToast('error')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Sticky" description="Transient service-driven notifications for user actions." [htmlCode]="examples.feedback2Item5.html" [tsCode]="examples.feedback2.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button label="Sticky" variant="secondary" icon="thumbtack" (onClick)="showStickyToast()" />
          </div>
        </app-example-preview>

        <app-example-preview title="Clear" description="Transient service-driven notifications for user actions." [htmlCode]="examples.feedback2Item6.html" [tsCode]="examples.feedback2.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button label="Clear" variant="secondary" [outlined]="true" icon="trash" (onClick)="clearToasts()" />
          </div>
        </app-example-preview>
      </app-examples-layout>
      }

      @if (isActive('progress')) {
      <app-examples-layout
        id="progress"
        kicker="Examples"
        title="Progress"
        description="Determinate and indeterminate loading states."
      >
                <app-example-preview title="Upload" description="Determinate and indeterminate loading states." [htmlCode]="examples.feedback3Item1.html" [tsCode]="examples.feedback3.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-progress-bar label="Upload" [value]="72" severity="success" hint="Determinate operation with visible value." />
          </div>
        </app-example-preview>

        <app-example-preview title="Review queue" description="Determinate and indeterminate loading states." [htmlCode]="examples.feedback3Item2.html" [tsCode]="examples.feedback3.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-progress-bar label="Review queue" [value]="108" severity="warn" hint="Values are clamped to the valid 0-100 range." />
          </div>
        </app-example-preview>

        <app-example-preview title="Video upload" description="Determinate and indeterminate loading states." [htmlCode]="examples.feedback3Item3.html" [tsCode]="examples.feedback3.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-progress-bar
            label="Video upload"
            mode="buffer"
            [value]="48"
            [bufferValue]="76"
            severity="info"
            valueTemplate="{value}% sent"
            hint="Buffer mode separates transferred progress from prepared chunks."
            />
          </div>
        </app-example-preview>

        <app-example-preview title="Syncing" description="Determinate and indeterminate loading states." [htmlCode]="examples.feedback3Item4.html" [tsCode]="examples.feedback3.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-progress-bar label="Syncing" mode="indeterminate" severity="info" />
          </div>
        </app-example-preview>

        <app-example-preview title="Preparing report" description="Determinate and indeterminate loading states." [htmlCode]="examples.feedback3Item5.html" [tsCode]="examples.feedback3.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-progress-bar label="Preparing report" mode="query" severity="danger" [showValue]="false" hint="Query mode is useful when the backend starts work before progress is known." />
          </div>
        </app-example-preview>

        <app-example-preview title="Archived import" description="Determinate and indeterminate loading states." [htmlCode]="examples.feedback3Item6.html" [tsCode]="examples.feedback3.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-progress-bar label="Archived import" [value]="32" [disabled]="true" hint="Disabled progress is visually muted while preserving accessibility semantics." />
          </div>
        </app-example-preview>
      </app-examples-layout>
      }

      @if (isActive('skeleton')) {
      <app-examples-layout
        id="skeleton"
        kicker="Examples"
        title="Skeleton"
        description="Placeholder layouts for pages, forms, lists, tables, and compact profile rows."
      >
        <div class="example-grid">
          <app-example-preview title="Skeleton" description="Placeholder layouts for pages, forms, lists, tables, and compact profile rows." [htmlCode]="examples.feedback4.html" [tsCode]="examples.feedback4.ts">
          <div preview>
            <div class="workspace-skeleton" role="status" aria-label="Loading workspace summary">
              <div class="workspace-skeleton__identity">
                <ui-skeleton size="3.5rem" shape="rounded" />
                <div class="workspace-skeleton__copy">
                  <ui-skeleton width="100%" height="1rem" />
                  <ui-skeleton width="70%" height="0.875rem" />
                  <ui-skeleton width="85%" height="0.875rem" />
                </div>
              </div>

              <div class="workspace-skeleton__metrics" aria-hidden="true">
                @for (item of workspaceMetricSkeletons; track item) {
                  <ui-skeleton
                    styleClass="workspace-skeleton__metric workspace-skeleton__metric--desktop"
                    width="9.375rem"
                    height="4.375rem"
                    shape="rounded"
                  />
                }
                <div class="workspace-skeleton__metric-grid">
                  @for (item of workspaceMetricSkeletons; track item) {
                    <ui-skeleton width="5.3125rem" height="1.875rem" shape="rounded" />
                  }
                </div>
                <div class="workspace-skeleton__rail">
                  <ui-skeleton width="1.875rem" height="4.375rem" shape="rectangle" />
                </div>
              </div>
            </div>

          </div>
        </app-example-preview>

          <app-example-preview title="Skeleton" description="Placeholder layouts for pages, forms, lists, tables, and compact profile rows." [htmlCode]="examples.feedback5.html" [tsCode]="examples.feedback5.ts">
          <div preview>
            <div class="workspace-bar-skeleton" role="status" aria-label="Loading workspace toolbar">
              <ui-skeleton width="100%" height="3.125rem" shape="rounded" />
            </div>

          </div>
        </app-example-preview>

                    <app-example-preview title="Skeleton 1" description="Placeholder layouts for pages, forms, lists, tables, and compact profile rows." [htmlCode]="examples.feedback6Item1.html" [tsCode]="examples.feedback6.ts">
            <div preview class="example-preview example-preview--wrap">
              <ui-skeleton width="100%" height="1rem" />
            </div>
          </app-example-preview>

          <app-example-preview title="Skeleton 2" description="Placeholder layouts for pages, forms, lists, tables, and compact profile rows." [htmlCode]="examples.feedback6Item2.html" [tsCode]="examples.feedback6.ts">
            <div preview class="example-preview example-preview--wrap">
              <ui-skeleton width="100%" height="1rem" />
            </div>
          </app-example-preview>

          <app-example-preview title="Skeleton 3" description="Placeholder layouts for pages, forms, lists, tables, and compact profile rows." [htmlCode]="examples.feedback6Item3.html" [tsCode]="examples.feedback6.ts">
            <div preview class="example-preview example-preview--wrap">
              <ui-skeleton width="75%" height="1rem" />
            </div>
          </app-example-preview>

          <app-example-preview title="Skeleton 4" description="Placeholder layouts for pages, forms, lists, tables, and compact profile rows." [htmlCode]="examples.feedback6Item4.html" [tsCode]="examples.feedback6.ts">
            <div preview class="example-preview example-preview--wrap">
              <ui-skeleton width="42%" height="1rem" />
            </div>
          </app-example-preview>
          <app-example-preview title="Skeleton" description="Placeholder layouts for pages, forms, lists, tables, and compact profile rows." [htmlCode]="examples.feedback7.html" [tsCode]="examples.feedback7.ts">
          <div preview>
            <div class="skeleton-list" role="status" aria-label="Loading activity list">
              @for (item of listSkeletons; track item) {
                <div class="skeleton-list__item">
                  <ui-skeleton size="2.5rem" shape="circle" />
                  <div class="skeleton-lines skeleton-lines--compact">
                    <ui-skeleton width="70%" height="1rem" />
                    <ui-skeleton width="40%" height="0.875rem" />
                  </div>
                </div>
              }
            </div>

          </div>
        </app-example-preview>
                    <app-example-preview title="Skeleton 1" description="Placeholder layouts for pages, forms, lists, tables, and compact profile rows." [htmlCode]="examples.feedback8Item1.html" [tsCode]="examples.feedback8.ts">
            <div preview class="example-preview example-preview--wrap">
              <ui-skeleton width="100%" height="11rem" />
            </div>
          </app-example-preview>

          <app-example-preview title="Skeleton 2" description="Placeholder layouts for pages, forms, lists, tables, and compact profile rows." [htmlCode]="examples.feedback8Item2.html" [tsCode]="examples.feedback8.ts">
            <div preview class="example-preview example-preview--wrap">
              <ui-skeleton width="60%" height="1.5rem" />
            </div>
          </app-example-preview>

          <app-example-preview title="Skeleton 3" description="Placeholder layouts for pages, forms, lists, tables, and compact profile rows." [htmlCode]="examples.feedback8Item3.html" [tsCode]="examples.feedback8.ts">
            <div preview class="example-preview example-preview--wrap">
              <ui-skeleton width="100%" height="1rem" />
            </div>
          </app-example-preview>

          <app-example-preview title="Skeleton 4" description="Placeholder layouts for pages, forms, lists, tables, and compact profile rows." [htmlCode]="examples.feedback8Item4.html" [tsCode]="examples.feedback8.ts">
            <div preview class="example-preview example-preview--wrap">
              <ui-skeleton width="80%" height="1rem" />
            </div>
          </app-example-preview>
          <app-example-preview title="Skeleton" description="Placeholder layouts for pages, forms, lists, tables, and compact profile rows." [htmlCode]="examples.feedback9.html" [tsCode]="examples.feedback9.ts">
          <div preview>
            <div class="skeleton-table" role="status" aria-label="Loading table rows">
              @for (row of tableSkeletonRows; track row) {
                <div class="skeleton-table__row">
                  @for (col of tableSkeletonCols; track col) {
                    <ui-skeleton width="100%" height="1rem" />
                  }
                </div>
              }
            </div>

          </div>
        </app-example-preview>
          <app-example-preview title="Skeleton" description="Placeholder layouts for pages, forms, lists, tables, and compact profile rows." [htmlCode]="examples.feedback10.html" [tsCode]="examples.feedback10.ts">
          <div preview>
            <div class="skeleton-form" role="status" aria-label="Loading form fields">
              @for (item of formSkeletons; track item) {
                <div class="skeleton-form__field">
                  <ui-skeleton width="36%" height="0.75rem" animation="pulse" />
                  <ui-skeleton width="100%" height="2.75rem" animation="pulse" />
                </div>
              }
              <div class="skeleton-form__actions">
                <ui-skeleton width="6rem" height="2.5rem" animation="pulse" />
                <ui-skeleton width="5rem" height="2.5rem" animation="pulse" />
              </div>
            </div>

          </div>
        </app-example-preview>
                    <app-example-preview title="Skeleton 1" description="Placeholder layouts for pages, forms, lists, tables, and compact profile rows." [htmlCode]="examples.feedback11Item1.html" [tsCode]="examples.feedback11.ts">
            <div preview class="example-preview example-preview--wrap">
              <ui-skeleton size="3.25rem" shape="circle" />
            </div>
          </app-example-preview>

          <app-example-preview title="Skeleton 2" description="Placeholder layouts for pages, forms, lists, tables, and compact profile rows." [htmlCode]="examples.feedback11Item2.html" [tsCode]="examples.feedback11.ts">
            <div preview class="example-preview example-preview--wrap">
              <ui-skeleton width="8rem" height="1rem" />
            </div>
          </app-example-preview>

          <app-example-preview title="Skeleton 3" description="Placeholder layouts for pages, forms, lists, tables, and compact profile rows." [htmlCode]="examples.feedback11Item3.html" [tsCode]="examples.feedback11.ts">
            <div preview class="example-preview example-preview--wrap">
              <ui-skeleton width="5rem" height="0.875rem" />
            </div>
          </app-example-preview>

          <app-example-preview title="Skeleton 4" description="Placeholder layouts for pages, forms, lists, tables, and compact profile rows." [htmlCode]="examples.feedback11Item4.html" [tsCode]="examples.feedback11.ts">
            <div preview class="example-preview example-preview--wrap">
              <ui-skeleton size="3rem" shape="circle" />
            </div>
          </app-example-preview>

          <app-example-preview title="Skeleton 5" description="Placeholder layouts for pages, forms, lists, tables, and compact profile rows." [htmlCode]="examples.feedback11Item5.html" [tsCode]="examples.feedback11.ts">
            <div preview class="example-preview example-preview--wrap">
              <ui-skeleton size="3rem" shape="square" animation="pulse" />
            </div>
          </app-example-preview>

          <app-example-preview title="Skeleton 6" description="Placeholder layouts for pages, forms, lists, tables, and compact profile rows." [htmlCode]="examples.feedback11Item6.html" [tsCode]="examples.feedback11.ts">
            <div preview class="example-preview example-preview--wrap">
              <ui-skeleton width="10rem" height="2.75rem" shape="rounded" animation="none" />
            </div>
          </app-example-preview>
        </div>
      </app-examples-layout>
      }
    </app-docs-page>
  `,
  styles: [`
    .feedback-toast-demo {
      display: grid;
      grid-template-columns: auto minmax(0, 1fr) auto;
      align-items: start;
      gap: 0.75rem;
      width: min(24rem, calc(100vw - 2rem));
      padding: 0.875rem 1rem;
      color: var(--ds-text);
      background: var(--ds-surface-card);
      border: 1px solid var(--ds-border);
      border-left: 4px solid var(--ds-primary);
      border-radius: var(--ds-card-radius);
      box-shadow: var(--ds-overlay-shadow);
    }

    .feedback-toast-demo--success {
      border-left-color: var(--ds-success);
    }

    .feedback-toast-demo--warn {
      border-left-color: var(--ds-warning);
    }

    .feedback-toast-demo--error {
      border-left-color: var(--ds-danger);
    }

    .feedback-toast-demo--info {
      border-left-color: var(--ds-info);
    }

    .feedback-toast-demo__icon {
      margin-top: 0.15rem;
    }

    .feedback-toast-demo__content {
      display: grid;
      gap: 0.25rem;
      min-width: 0;
    }

    .feedback-toast-demo__content span {
      color: var(--ds-text-muted);
      overflow-wrap: anywhere;
    }

    .feedback-toast-demo__close {
      display: inline-grid;
      width: 1.75rem;
      height: 1.75rem;
      color: var(--ds-text-muted);
      background: transparent;
      border: 0;
      border-radius: 0.375rem;
      cursor: pointer;
      place-items: center;
    }

    .feedback-toast-demo__close:hover,
    .feedback-toast-demo__close:focus-visible {
      color: var(--ds-text);
      background: var(--ds-surface-muted);
      outline: 2px solid var(--ds-border-strong);
      outline-offset: 2px;
    }

    .skeleton-workspace-card {
      grid-column: 1 / -1;
    }

    .workspace-skeleton {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1.5rem;
      min-height: 5.25rem;
      min-width: 0;
    }

    .workspace-skeleton__identity {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      flex: 1 1 50%;
      min-width: 0;
    }

    .workspace-skeleton__copy {
      display: grid;
      gap: 0.5rem;
      flex: 1 1 auto;
      min-width: 0;
    }

    .workspace-skeleton__metrics {
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
      flex: 1 1 50%;
      min-width: 0;
    }

    .workspace-skeleton__metric-grid {
      display: none;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 0.5rem;
      align-self: center;
    }

    .workspace-skeleton__rail {
      width: 1.875rem;
      height: 4.375rem;
      overflow: hidden;
      border-radius: 0.5rem 0 0 0.5rem;
      flex: 0 0 auto;
    }

    .workspace-bar-skeleton {
      min-height: 5.25rem;
      padding: 1rem;
    }

    .skeleton-lines,
    .skeleton-list,
    .skeleton-form,
    .skeleton-form__field {
      display: grid;
      gap: 0.75rem;
      min-width: 0;
    }

    .skeleton-lines--compact {
      gap: 0.35rem;
      flex: 1;
    }

    .skeleton-list__item,
    .skeleton-avatar {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      min-width: 0;
    }

    .skeleton-card {
      display: grid;
      gap: 1rem;
      overflow: hidden;
      border: 1px solid var(--ds-border);
      border-radius: var(--ds-control-radius);
    }

    .skeleton-card .skeleton-lines {
      padding: 0 1rem 1rem;
    }

    .skeleton-table {
      display: grid;
      gap: 0.75rem;
      overflow: hidden;
    }

    .skeleton-table__row {
      display: grid;
      grid-template-columns: repeat(5, minmax(0, 1fr));
      gap: 1rem;
      min-width: 0;
    }

    .skeleton-form__actions {
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
      padding-top: 0.25rem;
    }

    @media (max-width: 1280px) {
      .workspace-skeleton__metric--desktop {
        display: none;
      }

      .workspace-skeleton__metric-grid {
        display: grid;
      }
    }

    @media (max-width: 760px) {
      .workspace-skeleton {
        align-items: stretch;
        flex-direction: column;
      }

      .workspace-skeleton__metrics {
        justify-content: space-between;
      }

      .skeleton-table__row {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }

      .skeleton-form__actions {
        justify-content: flex-start;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FeedbackExamplesComponent {
  protected readonly examples = UIFeedbackExampleTemplate;

  private readonly route = inject(ActivatedRoute);
  private readonly toast = inject(UiToastService);
  private readonly routeSection = this.normalizeSection(this.route.snapshot.routeConfig?.path);
  protected readonly showContrastMessage = signal(true);
  protected readonly messageState = signal('waiting');
  protected readonly toastState = signal('waiting');
  protected readonly workspaceMetricSkeletons = [1, 2, 3, 4];
  protected readonly listSkeletons = [1, 2, 3];
  protected readonly tableSkeletonRows = [1, 2, 3, 4];
  protected readonly tableSkeletonCols = [1, 2, 3, 4, 5];
  protected readonly formSkeletons = [1, 2, 3];

  private readonly allSections: DocsPageSection[] = [
    { id: 'messages', label: 'Message' },
    { id: 'toast', label: 'Toast' },
    { id: 'progress', label: 'Progress Bar' },
    { id: 'skeleton', label: 'Skeleton' }
  ];

  protected readonly pageTitle = computed(() => this.allSections.find(section => section.id === this.routeSection)?.label ?? 'Feedback');

  protected readonly pageDescription = computed(() => {
    const descriptions: Record<string, string> = {
      messages: 'Semantic inline messages for common app states.',
      toast: 'Transient service-driven notifications for user actions.',
      progress: 'Determinate and indeterminate loading states.',
      skeleton: 'Placeholder layouts for pages, forms, lists, tables, and compact profile rows.'
    };

    return descriptions[this.routeSection] ?? 'Feedback primitives for inline status, transient toast notifications, background work, and loading placeholders.';
  });

  protected readonly sections = computed<DocsPageSection[]>(() => this.allSections.filter(section => this.isActive(section.id)));

  protected isActive(section: string): boolean {
    return this.routeSection === section || this.routeSection === 'all';
  }

  protected showToast(severity: 'success' | 'info' | 'warn' | 'error'): void {
    const copy: Record<'success' | 'info' | 'warn' | 'error', [string, string]> = {
      success: ['Saved', 'The record was updated successfully.'],
      info: ['Queued', 'The background task is now running.'],
      warn: ['Review', 'Check permissions before continuing.'],
      error: ['Failed', 'The request could not be completed.']
    };

    this.toast.add({
      severity,
      summary: copy[severity][0],
      detail: copy[severity][1],
      life: 5000
    });
    this.toastState.set(`${copy[severity][0]} toast shown`);
  }

  protected showStickyToast(): void {
    this.toast.add({
      severity: 'secondary',
      summary: 'Pinned',
      detail: 'This sticky notification stays until it is dismissed or cleared.',
      sticky: true,
      closeAriaLabel: 'Dismiss pinned notification'
    });
    this.toastState.set('Pinned toast shown');
  }

  protected clearToasts(): void {
    this.toast.clear();
    this.toastState.set('Toasts cleared');
  }

  protected onMessageClosed(): void {
    this.showContrastMessage.set(false);
    this.messageState.set('contrast message closed');
  }

  private normalizeSection(path: string | undefined): string {
    const leaf = path?.split('/').pop();

    if (leaf === 'message') {
      return 'messages';
    }

    if (leaf === 'progress-bar') {
      return 'progress';
    }

    return leaf ?? 'all';
  }
}
