import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { UiSplitButtonComponent } from '@vertexng/design-system/material/actions/ui-split-button/ui-split-button.component';
import { MenuItem } from '@vertexng/design-system-types/interface/MenuItem';
import { DocsPageComponent, DocsPageSection } from '../docs-page/docs-page.component';
import { ExamplePreviewComponent } from '../shared/example-preview.component';
import { ExamplesLayoutComponent } from '../shared/examples-layout.component';
import { UISplitButtonExampleTemplate } from './split-button-example-preview';

@Component({
  selector: 'app-split-button-examples',
  standalone: true,
  imports: [DocsPageComponent, UiSplitButtonComponent, ExamplePreviewComponent, ExamplesLayoutComponent],
  template: `
    <app-docs-page
      kicker="Actions"
      title="Split Button"
      description="Primary command plus a contextual menu for related actions."
      [sections]="sections"
    >
      <app-examples-layout
        id="basic"
        kicker="Examples"
        title="Basic"
        description="Use when the primary action has related secondary commands."
      >
        <p summary class="muted-copy">Primary action: {{ primaryAction() }} | Menu action: {{ selectedAction() }} | Menu: {{ menuState() }} | Dropdown clicks: {{ dropdownClicks() }}</p>
        <app-example-preview title="Save" description="Primary split action with related save options." [htmlCode]="examples.basicSave.html" [tsCode]="examples.basicSave.ts">
          <div preview class="example-preview example-preview--wrap">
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
          </div>
        </app-example-preview>
        <app-example-preview title="Actions" description="Outlined secondary split action." [htmlCode]="examples.basicActions.html" [tsCode]="examples.basicActions.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-split-button [items]="items" [outlined]="true" icon="cog" label="Actions" variant="secondary" (onClick)="primaryAction.set('Actions')" />
          </div>
        </app-example-preview>
        <app-example-preview title="Approve" description="Semantic success split action." [htmlCode]="examples.basicApprove.html" [tsCode]="examples.basicApprove.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-split-button [items]="items" label="Approve" severity="success" (onClick)="primaryAction.set('Approve')" (itemSelected)="selectItem($event)" />
          </div>
        </app-example-preview>
        <app-example-preview title="More" description="Rounded informational split action." [htmlCode]="examples.basicMore.html" [tsCode]="examples.basicMore.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-split-button [items]="items" [rounded]="true" icon="ellipsis-h" label="More" severity="info" (onClick)="primaryAction.set('More')" />
          </div>
        </app-example-preview>
      </app-examples-layout>

      <app-examples-layout
        id="states"
        kicker="Examples"
        title="States"
        description="Disabled, compact, loading, empty, and rich menu states."
      >
                <app-example-preview title="Disabled" description="Disabled, compact, loading, empty, and rich menu states." [htmlCode]="examples.splitButton2Item1.html" [tsCode]="examples.splitButton2.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-split-button [items]="items" label="Disabled" [disabled]="true" />
          </div>
        </app-example-preview>

        <app-example-preview title="Small" description="Disabled, compact, loading, empty, and rich menu states." [htmlCode]="examples.splitButton2Item2.html" [tsCode]="examples.splitButton2.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-split-button [items]="items" label="Small" size="small" />
          </div>
        </app-example-preview>

        <app-example-preview title="Medium" description="Disabled, compact, loading, empty, and rich menu states." [htmlCode]="examples.splitButton2Item3.html" [tsCode]="examples.splitButton2.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-split-button [items]="items" label="Medium" size="medium" variant="secondary" />
          </div>
        </app-example-preview>

        <app-example-preview title="Large" description="Disabled, compact, loading, empty, and rich menu states." [htmlCode]="examples.splitButton2Item4.html" [tsCode]="examples.splitButton2.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-split-button [items]="items" label="Large" size="large" variant="warn" />
          </div>
        </app-example-preview>

        <app-example-preview title="Loading" description="Disabled, compact, loading, empty, and rich menu states." [htmlCode]="examples.splitButton2Item5.html" [tsCode]="examples.splitButton2.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-split-button [items]="items" label="Loading" loadingLabel="Saving" icon="sync" [loading]="loading()" (onClick)="runLoadingDemo()" />
          </div>
        </app-example-preview>

        <app-example-preview title="Finish loading" description="Disabled, compact, loading, empty, and rich menu states." [htmlCode]="examples.splitButton2Item6.html" [tsCode]="examples.splitButton2.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-split-button [items]="[]" label="Finish loading" variant="secondary" [outlined]="true" [disabled]="!loading()" (onClick)="finishLoadingDemo()" />
          </div>
        </app-example-preview>

        <app-example-preview title="No actions" description="Disabled, compact, loading, empty, and rich menu states." [htmlCode]="examples.splitButton2Item7.html" [tsCode]="examples.splitButton2.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-split-button [items]="[]" label="No actions" variant="secondary" />
          </div>
        </app-example-preview>

        <app-example-preview title="Text danger" description="Disabled, compact, loading, empty, and rich menu states." [htmlCode]="examples.splitButton2Item8.html" [tsCode]="examples.splitButton2.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-split-button [items]="dangerItems" [text]="true" label="Text danger" severity="danger" />
          </div>
        </app-example-preview>

        <app-example-preview title="Finalize quarterly compliance review with notification" description="Disabled, compact, loading, empty, and rich menu states." [htmlCode]="examples.splitButton2Item9.html" [tsCode]="examples.splitButton2.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-split-button
            [items]="items"
            label="Finalize quarterly compliance review with notification"
            variant="contrast"
            [fullWidth]="true"
            styleClass="is-label-wrap"
            tooltip="Finalize quarterly compliance review with notification"
            />
          </div>
        </app-example-preview>
      </app-examples-layout>

      <app-examples-layout
        id="enterprise"
        kicker="Examples"
        title="Enterprise Layout"
        description="Full-width command rows, destructive secondary actions, badges, shortcuts, and stable labels."
      >
                <app-example-preview title="Submit review" description="Full-width command rows, destructive secondary actions, badges, shortcuts, and stable labels." [htmlCode]="examples.splitButton3Item1.html" [tsCode]="examples.splitButton3.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-split-button
            splitButtonId="split-demo-submit"
            [items]="reviewItems"
            icon="check"
            label="Submit review"
            severity="success"
            [fullWidth]="true"
            dropdownAriaLabel="Open submit review alternatives"
            (onClick)="primaryAction.set('Submit review')"
            (itemSelected)="selectItem($event)"
            />
          </div>
        </app-example-preview>

        <app-example-preview title="Risk action" description="Full-width command rows, destructive secondary actions, badges, shortcuts, and stable labels." [htmlCode]="examples.splitButton3Item2.html" [tsCode]="examples.splitButton3.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-split-button
            [items]="dangerItems"
            icon="shield"
            label="Risk action"
            severity="danger"
            [outlined]="true"
            [fullWidth]="true"
            [style]="dangerButtonStyle"
            (itemSelected)="selectItem($event)"
            />
          </div>
        </app-example-preview>
      </app-examples-layout>
    </app-docs-page>
  `,
  styles: [`
    .split-button-stack {
      display: grid;
      gap: 0.75rem;
      width: min(100%, 30rem);
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SplitButtonExamplesComponent {
  protected readonly examples = UISplitButtonExampleTemplate;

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

  protected readonly sections: DocsPageSection[] = [
    { id: 'basic', label: 'Basic' },
    { id: 'states', label: 'States' },
    { id: 'enterprise', label: 'Enterprise' }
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
}
