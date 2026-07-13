const exampleTypeScript = `export class SplitButtonExamplesComponent {
  protected readonly primaryAction = signal('None');

  protected readonly selectedAction = signal('None');

  protected readonly loading = signal(false);

  protected readonly menuState = signal('closed');

  protected readonly dropdownClicks = signal(0);

  protected readonly dangerButtonStyle = { fontWeight: 700 };

  protected readonly items: MenuItem[] = [
      {
        label: 'Save draft',
        description: 'Keep this record private',
        icon: 'file',
        shortcut: 'Ctrl+S',
        command: () => this.selectedAction.set('Save draft')
      },
      {
        label: 'Save as template',
        description: 'Reuse this setup later',
        icon: 'copy',
        badge: 'New',
        shortcut: 'Ctrl+Shift+S',
        command: () => this.selectedAction.set('Save as template')
      },
      { separator: true },
      { label: 'Archive', description: 'Move out of active work', icon: 'box', severity: 'warn', command: () => this.selectedAction.set('Archive') },
      { label: 'Delete', description: 'Permanent destructive action', icon: 'trash', severity: 'danger', command: () => this.selectedAction.set('Delete') },
      { label: 'Restricted', description: 'Requires elevated access', icon: 'lock', disabled: true },
      { label: 'Hidden action', visible: false, command: () => this.selectedAction.set('Hidden action') }
    ];

  protected readonly reviewItems: MenuItem[] = [
      { label: 'Submit and close', description: 'Complete the review workflow', icon: 'check-circle', shortcut: 'Ctrl+Enter', command: () => this.selectedAction.set('Submit and close') },
      { label: 'Submit and notify', description: 'Send a notification to the assignee', icon: 'send', badge: '3', command: () => this.selectedAction.set('Submit and notify') },
      { separator: true },
      { label: 'Save for later', description: 'Keep changes without routing', icon: 'clock', severity: 'secondary', command: () => this.selectedAction.set('Save for later') }
    ];

  protected readonly dangerItems: MenuItem[] = [
      { label: 'Escalate risk', description: 'Route this record to a supervisor', icon: 'arrow-up', severity: 'warn', command: () => this.selectedAction.set('Escalate risk') },
      { label: 'Suspend account', description: 'Temporary access hold', icon: 'ban', severity: 'danger', command: () => this.selectedAction.set('Suspend account') },
      { label: 'Delete record', description: 'Permanent destructive action', icon: 'trash', severity: 'danger', disabled: true }
    ];

  protected selectItem(item: MenuItem): void {
      if (item.label) {
        this.selectedAction.set(item.label);
      }
    }

  protected runLoadingDemo(): void {
      if (this.loading()) {
        return;
      }

      this.loading.set(true);
      this.primaryAction.set('Loading started');
    }

  protected finishLoadingDemo(): void {
      if (!this.loading()) {
        return;
      }

      this.loading.set(false);
      this.primaryAction.set('Loading finished');
    }
}`;

export const UISplitButtonExampleTemplate = {
  basicSave: { html: `<ui-split-button [items]="items" icon="save" label="Save" menuAriaLabel="Save options" />`, ts: exampleTypeScript },
  basicActions: { html: `<ui-split-button [items]="items" [outlined]="true" icon="cog" label="Actions" variant="secondary" />`, ts: exampleTypeScript },
  basicApprove: { html: `<ui-split-button [items]="items" label="Approve" severity="success" />`, ts: exampleTypeScript },
  basicMore: { html: `<ui-split-button [items]="items" [rounded]="true" icon="ellipsis-h" label="More" severity="info" />`, ts: exampleTypeScript },
  splitButton1: { html: `<div class="example-preview example-preview--wrap">
            <ui-split-button
              [items]="items"
              icon="save"
              label="Save"
              menuAriaLabel="Save options"
              (onClick)="primaryAction.set('Save')"
              (onDropdownClick)="dropdownClicks.update(value => value + 1)"
              (menuShow)="menuState.set('open')"
              (menuHide)="menuState.set('closed')"
            />
            <ui-split-button [items]="items" [outlined]="true" icon="cog" label="Actions" variant="secondary" (onClick)="primaryAction.set('Actions')" />
            <ui-split-button [items]="items" label="Approve" severity="success" (onClick)="primaryAction.set('Approve')" (itemSelected)="selectItem($event)" />
            <ui-split-button [items]="items" [rounded]="true" icon="ellipsis-h" label="More" severity="info" (onClick)="primaryAction.set('More')" />
          </div>
          <p class="muted-copy">Primary action: {{ primaryAction() }} | Menu action: {{ selectedAction() }} | Menu: {{ menuState() }} | Dropdown clicks: {{ dropdownClicks() }}</p>`, ts: exampleTypeScript },
  splitButton2: { ts: exampleTypeScript },
  splitButton3: { ts: exampleTypeScript },
  splitButton3Item1: { html: `<ui-split-button
              splitButtonId="split-demo-submit"
              [items]="reviewItems"
              icon="check"
              label="Submit review"
              severity="success"
              [fullWidth]="true"
              dropdownAriaLabel="Open submit review alternatives"
              (onClick)="primaryAction.set('Submit review')"
              (itemSelected)="selectItem($event)"
            />` },
  splitButton3Item2: { html: `<ui-split-button
              [items]="dangerItems"
              icon="shield"
              label="Risk action"
              severity="danger"
              [outlined]="true"
              [fullWidth]="true"
              [style]="dangerButtonStyle"
              (itemSelected)="selectItem($event)"
            />` },
  splitButton2Item1: { html: `<ui-split-button [items]="items" label="Disabled" [disabled]="true" />` },
  splitButton2Item2: { html: `<ui-split-button [items]="items" label="Small" size="small" />` },
  splitButton2Item3: { html: `<ui-split-button [items]="items" label="Medium" size="medium" variant="secondary" />` },
  splitButton2Item4: { html: `<ui-split-button [items]="items" label="Large" size="large" variant="warn" />` },
  splitButton2Item5: { html: `<ui-split-button [items]="items" label="Loading" loadingLabel="Saving" icon="sync" [loading]="loading()" (onClick)="runLoadingDemo()" />` },
  splitButton2Item6: { html: `<ui-split-button [items]="[]" label="Finish loading" variant="secondary" [outlined]="true" [disabled]="!loading()" (onClick)="finishLoadingDemo()" />` },
  splitButton2Item7: { html: `<ui-split-button [items]="[]" label="No actions" variant="secondary" />` },
  splitButton2Item8: { html: `<ui-split-button [items]="dangerItems" [text]="true" label="Text danger" severity="danger" />` },
  splitButton2Item9: { html: `<ui-split-button
              [items]="items"
              label="Finalize quarterly compliance review with notification"
              variant="contrast"
              [fullWidth]="true"
              styleClass="is-label-wrap"
              tooltip="Finalize quarterly compliance review with notification"
            />` }
} as const;
