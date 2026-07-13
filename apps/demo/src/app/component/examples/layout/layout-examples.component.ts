import { ChangeDetectionStrategy, Component, effect, inject, signal, viewChild } from '@angular/core';
import { UiCardComponent } from '@vertexng/design-system/material/layout/ui-card/ui-card.component';
import { UiDividerComponent } from '@vertexng/design-system/material/layout/ui-divider/ui-divider.component';
import { SplitterResizeEvent, UiSplitterComponent, UiSplitterPanelDirective } from '@vertexng/design-system/material/layout/ui-splitter/ui-splitter.component';
import { StepItem, UiStepperComponent } from '@vertexng/design-system/material/layout/ui-stepper/ui-stepper.component';
import { UiTabsComponent, UiTabCloseEvent, UiTabItem } from '@vertexng/design-system/material/layout/ui-tab/ui-tab.component';
import { TabPanelCompatComponent, TabViewCompatChangeEvent, TabViewCompatComponent } from '@vertexng/design-system/material/layout/ui-tab-view-compat/material-tabview-compat.component';
import { UiBrowserStorage } from '@vertexng/design-system/material/shared/browser-storage';
import { DocsPageComponent, DocsPageSection } from '../docs-page/docs-page.component';
import { ExamplePreviewComponent } from '../shared/example-preview.component';
import { ExamplesLayoutComponent } from '../shared/examples-layout.component';
import { UILayoutExampleTemplate } from './layout-example-preview';

@Component({
  selector: 'app-layout-examples',
  standalone: true,
  imports: [DocsPageComponent,
    TabPanelCompatComponent,
    TabViewCompatComponent,
    UiCardComponent,
    UiDividerComponent,
    UiSplitterComponent,
    UiSplitterPanelDirective,
    UiStepperComponent,
    UiTabsComponent, ExamplePreviewComponent, ExamplesLayoutComponent],
  template: `
    <app-docs-page
      kicker="Layout"
      title="Layout"
      description="Reusable layout primitives for framed content, dividers, and section switching."
      [sections]="sections"
    >
      <div class="docs-status-row" aria-label="Layout interaction status">
        <span class="docs-status-chip">Tab: {{ tabStatus() }}</span>
        <span class="docs-status-chip">Projected: {{ compatTabStatus() }}</span>
        <span class="docs-status-chip">Stepper: {{ stepperStatus() }}</span>
        <span class="docs-status-chip">Splitter: {{ splitterStatus() }}</span>
      </div>

      <app-examples-layout
        id="cards"
        kicker="Examples"
        title="Cards"
        description="Framed repeated items and compact content grouping."
      >
                <app-example-preview title="Profile" description="Framed repeated items and compact content grouping." [htmlCode]="examples.cardsItem1.html" [tsCode]="examples.cards.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-card header="Profile" subheader="Outlined card" variant="outlined" [interactive]="true">
            <div class="layout-metric">
            <strong>128</strong>
            <span>Active users</span>
            </div>
            <p class="muted-copy">Use cards for repeated items and genuinely framed tool surfaces.</p>
            </ui-card>
          </div>
        </app-example-preview>

        <app-example-preview title="Review" description="Framed repeated items and compact content grouping." [htmlCode]="examples.cardsItem2.html" [tsCode]="examples.cards.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-card header="Review" subheader="Elevated card" variant="elevated" padding="large">
            <div class="layout-metric">
            <strong>94%</strong>
            <span>Completion</span>
            </div>
            <p class="muted-copy">Elevated cards are useful for focused operational panels.</p>
            </ui-card>
          </div>
        </app-example-preview>

        <app-example-preview title="Sync" description="Framed repeated items and compact content grouping." [htmlCode]="examples.cardsItem3.html" [tsCode]="examples.cards.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-card header="Sync" subheader="Loading card" variant="filled" [loading]="true">
            <p class="muted-copy">Loading state keeps the frame stable while content refreshes.</p>
            </ui-card>
          </div>
        </app-example-preview>
      </app-examples-layout>

      <app-examples-layout
        id="divider-tabs"
        kicker="Examples"
        title="Divider & Tabs"
        description="Section separation and compact local navigation."
      >
        <ng-template #tabContent let-tab let-index="index">
          <div class="tab-demo-panel">
            <strong>{{ tab.label }}</strong>
            <span>Panel {{ index + 1 }} uses the shared content template.</span>
          </div>
        </ng-template>
        <ng-template #closeableTabContent let-tab>
          <div class="tab-demo-panel">
            <strong>{{ tab.label }}</strong>
            <span>Closeable workspace tab for multi-document enterprise screens.</span>
          </div>
        </ng-template>
                <app-example-preview title="Section" description="Section separation and compact local navigation." [htmlCode]="examples.layout1Item1.html" [tsCode]="examples.layout1.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-divider label="Section" spacing="small" />
          </div>
        </app-example-preview>

        <app-example-preview title="Dashed inset" description="Section separation and compact local navigation." [htmlCode]="examples.layout1Item2.html" [tsCode]="examples.layout1.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-divider label="Dashed inset" type="dashed" align="left" variant="inset" inset="2rem" />
          </div>
        </app-example-preview>

        <app-example-preview title="Info boundary" description="Section separation and compact local navigation." [htmlCode]="examples.layout1Item3.html" [tsCode]="examples.layout1.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-divider label="Info boundary" type="solid" align="right" color="var(--ds-info)" thickness="2px" gap="1rem" />
          </div>
        </app-example-preview>

        <app-example-preview title="Divider 4" description="Section separation and compact local navigation." [htmlCode]="examples.layout1Item4.html" [tsCode]="examples.layout1.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-divider type="dotted" align="right" ariaLabel="Projected divider">
            Projected label
            </ui-divider>
          </div>
        </app-example-preview>

        <app-example-preview title="Divider 5" description="Section separation and compact local navigation." [htmlCode]="examples.layout1Item5.html" [tsCode]="examples.layout1.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-divider type="dotted" spacing="small" [decorative]="true" />
          </div>
        </app-example-preview>

        <app-example-preview title="OR" description="Section separation and compact local navigation." [htmlCode]="examples.layout1Item6.html" [tsCode]="examples.layout1.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-divider layout="vertical" label="OR" align="middle" type="dashed" spacing="small" thickness="2px" />
          </div>
        </app-example-preview>

        <app-example-preview title="Divider 7" description="Section separation and compact local navigation." [htmlCode]="examples.layout1Item7.html" [tsCode]="examples.layout1.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-divider layout="vertical" align="bottom" type="dotted" spacing="small" color="var(--ds-warning)" ariaLabel="Vertical dotted divider" />
          </div>
        </app-example-preview>

        <app-example-preview title="Tabs 8" description="Section separation and compact local navigation." [htmlCode]="examples.layout1Item8.html" [tsCode]="examples.layout1.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-tabs
            [tabs]="tabs"
            [(value)]="activeTab"
            size="large"
            ariaLabel="Record sections"
            [contentTemplate]="tabContent"
            (tabChange)="onTabChange($event)"
            />
          </div>
        </app-example-preview>

        <app-example-preview title="Scrollable" description="Section separation and compact local navigation." [htmlCode]="examples.layout1Item9.html" [tsCode]="examples.layout1.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-divider label="Scrollable" type="dotted" align="left" />
          </div>
        </app-example-preview>

        <app-example-preview title="Tabs 10" description="Section separation and compact local navigation." [htmlCode]="examples.layout1Item10.html" [tsCode]="examples.layout1.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-tabs
            [tabs]="scrollableTabs"
            [(value)]="activeScrollableTab"
            [scrollable]="true"
            [showNavigators]="true"
            size="small"
            ariaLabel="Scrollable record sections"
            [contentTemplate]="tabContent"
            (tabChange)="onScrollableTabChange($event)"
            />
          </div>
        </app-example-preview>

        <app-example-preview title="Closeable" description="Section separation and compact local navigation." [htmlCode]="examples.layout1Item11.html" [tsCode]="examples.layout1.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-divider label="Closeable" type="dashed" align="left" />
          </div>
        </app-example-preview>

        <app-example-preview title="Tabs 12" description="Section separation and compact local navigation." [htmlCode]="examples.layout1Item12.html" [tsCode]="examples.layout1.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-tabs
            #closeableTabsComponent
            [tabs]="closeableTabs()"
            [(value)]="activeCloseableTab"
            ariaLabel="Closeable workspace tabs"
            size="medium"
            [contentTemplate]="closeableTabContent"
            (tabChange)="onCloseableTabChange($event)"
            (tabClose)="closeWorkspaceTab($event)"
            />
          </div>
        </app-example-preview>
      </app-examples-layout>

      <app-examples-layout
        id="compat-tabs"
        kicker="Compatibility"
        title="Projected Tab View"
        description="Prime-style projected panels for legacy consumers, aligned with the same tab behavior and styling."
      >
        <app-example-preview title="Projected Tab View" description="Prime-style projected panels for legacy consumers, aligned with the same tab behavior and styling." [htmlCode]="examples.layout2.html" [tsCode]="examples.layout2.ts">
          <div preview>
          <ui-tab-view
            [(activeIndex)]="compatTabIndex"
            size="medium"
            ariaLabel="Projected tab view"
            (tabChange)="onCompatTabChange($event)"
          >
            <ui-tab-panel header="Summary" icon="chart-bar">
              <div class="tab-demo-panel">
                <strong>Summary</strong>
                <span>Projected content stays inside each panel for compatibility migrations.</span>
              </div>
            </ui-tab-panel>
            <ui-tab-panel header="Activity" badge="8">
              <div class="tab-demo-panel">
                <strong>Activity</strong>
                <span>Badges and keyboard navigation use the same interaction pattern as ui-tabs.</span>
              </div>
            </ui-tab-panel>
            <ui-tab-panel header="Locked" [disabled]="true">
              <div class="tab-demo-panel">
                <strong>Locked</strong>
                <span>This panel is intentionally disabled.</span>
              </div>
            </ui-tab-panel>
          </ui-tab-view>
          <p class="muted-copy">Active projected tab: {{ compatTabIndex() }}</p>

          </div>
        </app-example-preview>
      </app-examples-layout>

      <app-examples-layout
        id="stepper"
        kicker="Examples"
        title="Stepper"
        description="Linear workflow navigation with completed, active, disabled, and navigation states."
      >
        <app-example-preview title="Stepper" description="Linear workflow navigation with completed, active, disabled, and navigation states." [htmlCode]="examples.layout3.html" [tsCode]="examples.layout3.ts">
          <div preview>
          <ui-stepper
            [steps]="steps"
            [linear]="true"
            [(activeStep)]="activeStep"
            ariaLabel="Request workflow"
            (stepChange)="onStepChange($event)"
            (complete)="onStepComplete()"
          >
            @switch (activeStep()) {
              @case (0) {
                <p class="muted-copy">Collect request details and assign ownership.</p>
              }
              @case (1) {
                <p class="muted-copy">Review eligibility, risks, and required documentation.</p>
              }
              @default {
                <p class="muted-copy">Confirm the decision and notify the requester.</p>
              }
            }
          </ui-stepper>

          </div>
        </app-example-preview>
      </app-examples-layout>

      <app-examples-layout
        id="splitter"
        kicker="Examples"
        title="Splitter"
        description="Resizable, keyboard-accessible split views with min sizes and persisted panel state."
      >
        <app-example-preview title="Splitter" description="Resizable, keyboard-accessible split views with min sizes and persisted panel state." [htmlCode]="examples.layout4.html" [tsCode]="examples.layout4.ts">
          <div preview>
          <ui-splitter
            ariaLabel="Work queue split view"
            [panelSizes]="[62, 38]"
            [minSizes]="[30, 25]"
            [gutterSize]="6"
            [keyboardStep]="3"
            [keyboardLargeStep]="12"
            stateKey="layout-demo-splitter"
            (resizeStart)="onSplitterResizeStart($event)"
            (resize)="onSplitterResize($event)"
            (resizeEnd)="onSplitterResizeEnd($event)"
          >
            <section class="splitter-panel-demo" [uiSplitterPanel]="62" [uiSplitterPanelMinSize]="30" uiSplitterPanelLabel="Queue">
              <strong>Work Queue</strong>
              <p>Use the gutter to resize the operational list and detail preview.</p>
              <div class="splitter-row">
                <span>Intake review</span>
                <b>12</b>
              </div>
              <div class="splitter-row">
                <span>Pending approval</span>
                <b>7</b>
              </div>
            </section>
            <aside class="splitter-panel-demo splitter-panel-demo--muted" [uiSplitterPanel]="38" [uiSplitterPanelMinSize]="25" uiSplitterPanelLabel="Details">
              <strong>Preview</strong>
              <p>Panel sizes are emitted on resize and stored for the next visit.</p>
              <p class="muted-copy">Last sizes: {{ splitterSizeLabel() }}</p>
            </aside>
          </ui-splitter>

          </div>
        </app-example-preview>
      </app-examples-layout>
    </app-docs-page>
  `,
  styles: [`
    .docs-status-row {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      min-width: 0;
      margin-bottom: 1.25rem;
    }

    .layout-metric {
      display: grid;
      gap: 0.2rem;
      min-width: 0;
      margin-bottom: 0.75rem;
    }

    .layout-metric strong {
      color: var(--ds-text);
      font-size: 1.5rem;
      line-height: 1;
    }

    .layout-metric span,
    .tab-demo-panel span {
      color: var(--ds-text-muted);
      font-size: 0.875rem;
    }

    .tab-demo-panel {
      display: grid;
      gap: 0.2rem;
      min-width: 0;
      padding: 0.75rem;
      border: 1px solid var(--ds-border);
      border-radius: var(--ds-control-radius);
      background: var(--ds-surface-card);
    }

    .divider-vertical-demo {
      display: flex;
      align-items: stretch;
      min-height: 5rem;
      padding: 0.75rem;
      border: 1px solid var(--ds-border);
      border-radius: var(--ds-control-radius);
      background: var(--ds-surface-muted);
    }

    .divider-vertical-demo span {
      display: inline-flex;
      align-items: center;
      color: var(--ds-text);
      font-size: 0.875rem;
      font-weight: 650;
    }

    .splitter-panel-demo {
      display: grid;
      align-content: start;
      gap: 0.75rem;
      min-height: 14rem;
      padding: 1rem;
      border: 1px solid var(--ds-border);
      border-radius: var(--ds-control-radius);
      background: var(--ds-surface-card);
    }

    .splitter-panel-demo--muted {
      background: var(--ds-surface-muted);
    }

    .splitter-panel-demo p {
      margin: 0;
      color: var(--ds-text-muted);
    }

    .splitter-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
      min-width: 0;
      padding: 0.65rem 0.75rem;
      border: 1px solid var(--ds-border);
      border-radius: var(--ds-control-radius);
      background: var(--ds-surface-muted);
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class LayoutExamplesComponent {
  protected readonly examples = UILayoutExampleTemplate;

  private readonly browserStorage = inject(UiBrowserStorage);
  private readonly closeableTabsComponent = viewChild<UiTabsComponent>('closeableTabsComponent');

  protected readonly activeTab = signal<string | number>('overview');
  protected readonly activeScrollableTab = signal<string | number>('summary');
  protected readonly activeCloseableTab = signal<string | number>('case-1');
  protected readonly compatTabIndex = signal(0);
  protected readonly activeStep = signal(1);
  protected readonly tabStatus = signal('Overview ready');
  protected readonly compatTabStatus = signal('Summary ready');
  protected readonly stepperStatus = signal('Review active');
  protected readonly splitterSizeLabel = signal(this.initialSplitterSizeLabel());
  protected readonly splitterStatus = signal(`${this.splitterSizeLabel()} ready`);
  private pendingCloseFocusValue: string | number | null = null;

  protected readonly tabs: UiTabItem[] = [
    { label: 'Overview', value: 'overview', icon: 'home' },
    { label: 'Usage', value: 'usage', badge: 3 },
    { label: 'API', value: 'api' },
    { label: 'Disabled', value: 'disabled', disabled: true }
  ];

  protected readonly scrollableTabs: UiTabItem[] = [
    { label: 'Summary', value: 'summary', icon: 'chart-bar' },
    { label: 'Activity', value: 'activity', badge: 8 },
    { label: 'Documents', value: 'documents' },
    { label: 'Approvals', value: 'approvals', badge: 2 },
    { label: 'Integrations', value: 'integrations' },
    { label: 'Notifications', value: 'notifications' },
    { label: 'Audit Trail', value: 'audit' },
    { label: 'Settings', value: 'settings' },
    { label: 'Security Review', value: 'security' },
    { label: 'Billing Rules', value: 'billing' },
    { label: 'Service History', value: 'history' }
  ];

  protected readonly closeableTabs = signal<UiTabItem[]>([
    { label: 'Case 1004', value: 'case-1', icon: 'file', closable: true },
    { label: 'Customer Profile', value: 'profile', icon: 'user', closable: true },
    { label: 'Audit Trail', value: 'audit-trail', badge: 4, closable: true },
    { label: 'Pinned Summary', value: 'summary', icon: 'thumbtack', closeDisabled: true }
  ]);

  protected readonly steps: StepItem[] = [
    { label: 'Request', description: 'Details' },
    { label: 'Review', description: 'Validation' },
    { label: 'Decision', description: 'Approval' },
    { label: 'Archive', description: 'Disabled', disabled: true }
  ];

  protected readonly sections: DocsPageSection[] = [
    { id: 'cards', label: 'Cards' },
    { id: 'divider-tabs', label: 'Divider & Tabs' },
    { id: 'compat-tabs', label: 'Projected Tabs' },
    { id: 'stepper', label: 'Stepper' },
    { id: 'splitter', label: 'Splitter' }
  ];

  constructor() {
    effect(() => {
      this.closeableTabs();
      const focusValue = this.pendingCloseFocusValue;
      if (focusValue == null || !this.closeableTabs().some(tab => tab.value === focusValue)) {
        return;
      }

      this.closeableTabsComponent()?.focusTabByValue(focusValue);
      this.pendingCloseFocusValue = null;
    });
  }

  protected onSplitterResizeEnd(event: SplitterResizeEvent): void {
    const sizeLabel = this.formatSizes(event.sizes);
    this.splitterSizeLabel.set(sizeLabel);
    this.splitterStatus.set(`Resize ended ${sizeLabel}`);
  }

  protected closeWorkspaceTab(event: UiTabCloseEvent): void {
    const tabs = this.closeableTabs();
    const nextTabs = tabs.filter(tab => tab.value !== event.tab.value);
    this.pendingCloseFocusValue = event.nextFocusValue;
    this.closeableTabs.set(nextTabs);

    if (this.activeCloseableTab() === event.tab.value) {
      const nextActive = nextTabs[event.index] ?? nextTabs[event.index - 1] ?? nextTabs[0];
      if (nextActive) {
        this.activeCloseableTab.set(nextActive.value);
      }
    }

    this.tabStatus.set(`Closed ${event.tab.label}`);
  }

  protected onTabChange(tab: UiTabItem): void {
    this.tabStatus.set(`Selected ${tab.label}`);
  }

  protected onScrollableTabChange(tab: UiTabItem): void {
    this.tabStatus.set(`Scrollable ${tab.label}`);
  }

  protected onCloseableTabChange(tab: UiTabItem): void {
    this.tabStatus.set(`Workspace ${tab.label}`);
  }

  protected onCompatTabChange(event: TabViewCompatChangeEvent): void {
    this.compatTabStatus.set(`Selected ${event.header}`);
  }

  protected onStepChange(index: number): void {
    this.stepperStatus.set(`${this.steps[index]?.label ?? 'Step'} active`);
  }

  protected onStepComplete(): void {
    this.stepperStatus.set('Workflow complete');
  }

  protected onSplitterResizeStart(event: SplitterResizeEvent): void {
    this.splitterStatus.set(`Resize started ${this.formatSizes(event.sizes)}`);
  }

  protected onSplitterResize(event: SplitterResizeEvent): void {
    this.splitterStatus.set(`Resizing ${this.formatSizes(event.sizes)}`);
  }

  private initialSplitterSizeLabel(): string {
    try {
      const parsed = JSON.parse(this.browserStorage.get('session')?.getItem('layout-demo-splitter') ?? '[]') as unknown;
      if (Array.isArray(parsed) && parsed.length === 2 && parsed.every(value => typeof value === 'number')) {
        return parsed.map(size => Math.round(size)).join(' / ');
      }
    } catch {
      return '62 / 38';
    }

    return '62 / 38';
  }

  private formatSizes(sizes: number[]): string {
    return sizes.map(size => Math.round(size)).join(' / ');
  }
}
