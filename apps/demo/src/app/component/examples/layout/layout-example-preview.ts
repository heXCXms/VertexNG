const exampleTypeScript = `export class LayoutExamplesComponent {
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

  protected readonly splitterStatus = signal(\`\${this.splitterSizeLabel()} ready\`);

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

  protected onSplitterResizeEnd(event: SplitterResizeEvent): void {
      const sizeLabel = this.formatSizes(event.sizes);
      this.splitterSizeLabel.set(sizeLabel);
      this.splitterStatus.set(\`Resize ended \${sizeLabel}\`);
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

      this.tabStatus.set(\`Closed \${event.tab.label}\`);
    }

  protected onTabChange(tab: UiTabItem): void {
      this.tabStatus.set(\`Selected \${tab.label}\`);
    }

  protected onScrollableTabChange(tab: UiTabItem): void {
      this.tabStatus.set(\`Scrollable \${tab.label}\`);
    }

  protected onCloseableTabChange(tab: UiTabItem): void {
      this.tabStatus.set(\`Workspace \${tab.label}\`);
    }

  protected onCompatTabChange(event: TabViewCompatChangeEvent): void {
      this.compatTabStatus.set(\`Selected \${event.header}\`);
    }

  protected onStepChange(index: number): void {
      this.stepperStatus.set(\`\${this.steps[index]?.label ?? 'Step'} active\`);
    }

  protected onStepComplete(): void {
      this.stepperStatus.set('Workflow complete');
    }

  protected onSplitterResizeStart(event: SplitterResizeEvent): void {
      this.splitterStatus.set(\`Resize started \${this.formatSizes(event.sizes)}\`);
    }

  protected onSplitterResize(event: SplitterResizeEvent): void {
      this.splitterStatus.set(\`Resizing \${this.formatSizes(event.sizes)}\`);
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
}`;

export const UILayoutExampleTemplate = {
  cards: { ts: exampleTypeScript },
  layout1: { ts: exampleTypeScript },
  layout2: { html: `<ui-tab-view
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
          <p class="muted-copy">Active projected tab: {{ compatTabIndex() }}</p>`, ts: exampleTypeScript },
  layout3: { html: `<ui-stepper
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
          </ui-stepper>`, ts: exampleTypeScript },
  layout4: { html: `<ui-splitter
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
          </ui-splitter>`, ts: exampleTypeScript },
  cardsItem1: { html: `<ui-card header="Profile" subheader="Outlined card" variant="outlined" [interactive]="true">
              <div class="layout-metric">
                <strong>128</strong>
                <span>Active users</span>
              </div>
              <p class="muted-copy">Use cards for repeated items and genuinely framed tool surfaces.</p>
            </ui-card>` },
  cardsItem2: { html: `<ui-card header="Review" subheader="Elevated card" variant="elevated" padding="large">
              <div class="layout-metric">
                <strong>94%</strong>
                <span>Completion</span>
              </div>
              <p class="muted-copy">Elevated cards are useful for focused operational panels.</p>
            </ui-card>` },
  cardsItem3: { html: `<ui-card header="Sync" subheader="Loading card" variant="filled" [loading]="true">
              <p class="muted-copy">Loading state keeps the frame stable while content refreshes.</p>
            </ui-card>` },
  layout1Item1: { html: `<ui-divider label="Section" spacing="small" />` },
  layout1Item2: { html: `<ui-divider label="Dashed inset" type="dashed" align="left" variant="inset" inset="2rem" />` },
  layout1Item3: { html: `<ui-divider label="Info boundary" type="solid" align="right" color="var(--ds-info)" thickness="2px" gap="1rem" />` },
  layout1Item4: { html: `<ui-divider type="dotted" align="right" ariaLabel="Projected divider">
            Projected label
          </ui-divider>` },
  layout1Item5: { html: `<ui-divider type="dotted" spacing="small" [decorative]="true" />` },
  layout1Item6: { html: `<ui-divider layout="vertical" label="OR" align="middle" type="dashed" spacing="small" thickness="2px" />` },
  layout1Item7: { html: `<ui-divider layout="vertical" align="bottom" type="dotted" spacing="small" color="var(--ds-warning)" ariaLabel="Vertical dotted divider" />` },
  layout1Item8: { html: `<ui-tabs
            [tabs]="tabs"
            [(value)]="activeTab"
            size="large"
            ariaLabel="Record sections"
            [contentTemplate]="tabContent"
            (tabChange)="onTabChange($event)"
          />` },
  layout1Item9: { html: `<ui-divider label="Scrollable" type="dotted" align="left" />` },
  layout1Item10: { html: `<ui-tabs
            [tabs]="scrollableTabs"
            [(value)]="activeScrollableTab"
            [scrollable]="true"
            [showNavigators]="true"
            size="small"
            ariaLabel="Scrollable record sections"
            [contentTemplate]="tabContent"
            (tabChange)="onScrollableTabChange($event)"
          />` },
  layout1Item11: { html: `<ui-divider label="Closeable" type="dashed" align="left" />` },
  layout1Item12: { html: `<ui-tabs
            #closeableTabsComponent
            [tabs]="closeableTabs()"
            [(value)]="activeCloseableTab"
            ariaLabel="Closeable workspace tabs"
            size="medium"
            [contentTemplate]="closeableTabContent"
            (tabChange)="onCloseableTabChange($event)"
            (tabClose)="closeWorkspaceTab($event)"
          />` }
} as const;
