const exampleTypeScript = `export class FeedbackExamplesComponent {
  private readonly toast = inject(UiToastService);

  protected readonly showContrastMessage = signal(true);

  protected readonly messageState = signal('waiting');

  protected readonly toastState = signal('waiting');

  protected readonly workspaceMetricSkeletons = [1, 2, 3, 4];

  protected readonly listSkeletons = [1, 2, 3];

  protected readonly tableSkeletonRows = [1, 2, 3, 4];

  protected readonly tableSkeletonCols = [1, 2, 3, 4, 5];

  protected readonly formSkeletons = [1, 2, 3];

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
      this.toastState.set(\`\${copy[severity][0]} toast shown\`);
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
}`;

export const UIFeedbackExampleTemplate = {
  contrastMessage: { html: `<ui-message severity="contrast" size="large" [closable]="true" text="Closable high-contrast announcement." />`, ts: exampleTypeScript },
  feedback1: { ts: exampleTypeScript },
  feedback2: { ts: exampleTypeScript },
  feedback3: { ts: exampleTypeScript },
  feedback4: { html: `<div class="workspace-skeleton" role="status" aria-label="Loading workspace summary">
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
            </div>`, ts: exampleTypeScript },
  feedback5: { html: `<div class="workspace-bar-skeleton" role="status" aria-label="Loading workspace toolbar">
              <ui-skeleton width="100%" height="3.125rem" shape="rounded" />
            </div>`, ts: exampleTypeScript },
  feedback6: { ts: exampleTypeScript },
  feedback7: { html: `<div class="skeleton-list" role="status" aria-label="Loading activity list">
              @for (item of listSkeletons; track item) {
                <div class="skeleton-list__item">
                  <ui-skeleton size="2.5rem" shape="circle" />
                  <div class="skeleton-lines skeleton-lines--compact">
                    <ui-skeleton width="70%" height="1rem" />
                    <ui-skeleton width="40%" height="0.875rem" />
                  </div>
                </div>
              }
            </div>`, ts: exampleTypeScript },
  feedback8: { ts: exampleTypeScript },
  feedback9: { html: `<div class="skeleton-table" role="status" aria-label="Loading table rows">
              @for (row of tableSkeletonRows; track row) {
                <div class="skeleton-table__row">
                  @for (col of tableSkeletonCols; track col) {
                    <ui-skeleton width="100%" height="1rem" />
                  }
                </div>
              }
            </div>`, ts: exampleTypeScript },
  feedback10: { html: `<div class="skeleton-form" role="status" aria-label="Loading form fields">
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
            </div>`, ts: exampleTypeScript },
  feedback11: { html: `<div class="skeleton-avatar" aria-label="Loading profile summary">
              <ui-skeleton size="3.25rem" shape="circle" />
              <div class="skeleton-lines skeleton-lines--compact">
                <ui-skeleton width="8rem" height="1rem" />
                <ui-skeleton width="5rem" height="0.875rem" />
              </div>
            </div>
            <div class="example-preview example-preview--wrap" aria-label="Skeleton shape examples">
              <ui-skeleton size="3rem" shape="circle" />
              <ui-skeleton size="3rem" shape="square" animation="pulse" />
              <ui-skeleton width="10rem" height="2.75rem" shape="rounded" animation="none" />
            </div>`, ts: exampleTypeScript },
  feedback11Item1: { html: `<ui-skeleton size="3.25rem" shape="circle" />` },
  feedback11Item2: { html: `<ui-skeleton width="8rem" height="1rem" />` },
  feedback11Item3: { html: `<ui-skeleton width="5rem" height="0.875rem" />` },
  feedback11Item4: { html: `<ui-skeleton size="3rem" shape="circle" />` },
  feedback11Item5: { html: `<ui-skeleton size="3rem" shape="square" animation="pulse" />` },
  feedback11Item6: { html: `<ui-skeleton width="10rem" height="2.75rem" shape="rounded" animation="none" />` },
  feedback8Item1: { html: `<ui-skeleton width="100%" height="11rem" />` },
  feedback8Item2: { html: `<ui-skeleton width="60%" height="1.5rem" />` },
  feedback8Item3: { html: `<ui-skeleton width="100%" height="1rem" />` },
  feedback8Item4: { html: `<ui-skeleton width="80%" height="1rem" />` },
  feedback6Item1: { html: `<ui-skeleton width="100%" height="1rem" />` },
  feedback6Item2: { html: `<ui-skeleton width="100%" height="1rem" />` },
  feedback6Item3: { html: `<ui-skeleton width="75%" height="1rem" />` },
  feedback6Item4: { html: `<ui-skeleton width="42%" height="1rem" />` },
  feedback3Item1: { html: `<ui-progress-bar label="Upload" [value]="72" severity="success" hint="Determinate operation with visible value." />` },
  feedback3Item2: { html: `<ui-progress-bar label="Review queue" [value]="108" severity="warn" hint="Values are clamped to the valid 0-100 range." />` },
  feedback3Item3: { html: `<ui-progress-bar
            label="Video upload"
            mode="buffer"
            [value]="48"
            [bufferValue]="76"
            severity="info"
            valueTemplate="{value}% sent"
            hint="Buffer mode separates transferred progress from prepared chunks."
          />` },
  feedback3Item4: { html: `<ui-progress-bar label="Syncing" mode="indeterminate" severity="info" />` },
  feedback3Item5: { html: `<ui-progress-bar label="Preparing report" mode="query" severity="danger" [showValue]="false" hint="Query mode is useful when the backend starts work before progress is known." />` },
  feedback3Item6: { html: `<ui-progress-bar label="Archived import" [value]="32" [disabled]="true" hint="Disabled progress is visually muted while preserving accessibility semantics." />` },
  feedback2Item1: { html: `<ui-button label="Success" variant="success" icon="check" (onClick)="showToast('success')" />` },
  feedback2Item2: { html: `<ui-button label="Info" variant="info" icon="info-circle" (onClick)="showToast('info')" />` },
  feedback2Item3: { html: `<ui-button label="Warning" variant="warn" icon="exclamation-triangle" (onClick)="showToast('warn')" />` },
  feedback2Item4: { html: `<ui-button label="Error" variant="danger" icon="times-circle" (onClick)="showToast('error')" />` },
  feedback2Item5: { html: `<ui-button label="Sticky" variant="secondary" icon="thumbtack" (onClick)="showStickyToast()" />` },
  feedback2Item6: { html: `<ui-button label="Clear" variant="secondary" [outlined]="true" icon="trash" (onClick)="clearToasts()" />` },
  feedback1Item1: { html: `<ui-message severity="success" text="Changes saved successfully." />` },
  feedback1Item2: { html: `<ui-message severity="info" text="Review the highlighted fields before continuing." />` },
  feedback1Item3: { html: `<ui-message severity="warn" text="This action may affect active users." />` },
  feedback1Item4: { html: `<ui-message severity="error" text="Unable to complete the request." />` },
  feedback1Item5: { html: `<ui-message severity="secondary" size="small" text="Secondary context with compact spacing." />` },
  feedback1Item6: { html: `<ui-message severity="info" role="note" ariaLive="off" text="Static helper copy does not interrupt assistive technology." />` }
} as const;
