import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { UiButtonComponent } from '@vertexng/design-system/material/actions/ui-button/ui-button.component';
import { DocsPageComponent, DocsPageSection } from '../docs-page/docs-page.component';
import { ExamplePreviewComponent } from '../shared/example-preview.component';
import { ExamplesLayoutComponent } from '../shared/examples-layout.component';
import { UIButtonExampleTemplate } from './button-example-preview';

@Component({
  selector: 'app-button-examples',
  standalone: true,
  imports: [DocsPageComponent, UiButtonComponent, ExamplePreviewComponent, ExamplesLayoutComponent],
  template: `
    <app-docs-page
      kicker="Actions"
      title="Button"
      description="Command surfaces for primary actions, severity actions, icon-only controls, loading, badge, tooltip, and disabled states."
      [sections]="sections"
    >
      <app-examples-layout
        id="examples"
        title="Button Examples"
        description="Severity, appearance, icon, size, loading, disabled, badge, and enterprise action states."
        [columns]="2"
        gap="lg"
      >
                <app-example-preview title="Primary" description="Primary, secondary, semantic, and contrast styling." [htmlCode]="examples.severityItem1.html" [tsCode]="examples.severity.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button label="Primary" (onClick)="recordAction('Primary')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Secondary" description="Primary, secondary, semantic, and contrast styling." [htmlCode]="examples.severityItem2.html" [tsCode]="examples.severity.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button label="Secondary" variant="secondary" (onClick)="recordAction('Secondary')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Success" description="Primary, secondary, semantic, and contrast styling." [htmlCode]="examples.severityItem3.html" [tsCode]="examples.severity.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button label="Success" severity="success" (onClick)="recordAction('Success')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Info" description="Primary, secondary, semantic, and contrast styling." [htmlCode]="examples.severityItem4.html" [tsCode]="examples.severity.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button label="Info" severity="info" (onClick)="recordAction('Info')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Warning" description="Primary, secondary, semantic, and contrast styling." [htmlCode]="examples.severityItem5.html" [tsCode]="examples.severity.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button label="Warning" severity="warn" (onClick)="recordAction('Warning')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Danger" description="Primary, secondary, semantic, and contrast styling." [htmlCode]="examples.severityItem6.html" [tsCode]="examples.severity.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button label="Danger" severity="danger" (onClick)="recordAction('Danger')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Help" description="Primary, secondary, semantic, and contrast styling." [htmlCode]="examples.severityItem7.html" [tsCode]="examples.severity.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button label="Help" severity="help" (onClick)="recordAction('Help')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Contrast" description="Primary, secondary, semantic, and contrast styling." [htmlCode]="examples.severityItem8.html" [tsCode]="examples.severity.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button label="Contrast" variant="contrast" (onClick)="recordAction('Contrast')" />
          </div>
        </app-example-preview>

                <app-example-preview title="Outlined" description="Outlined, text, raised, rounded, and icon-only commands." [htmlCode]="examples.appearanceItem1.html" [tsCode]="examples.appearance.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button [outlined]="true" label="Outlined" (onClick)="recordAction('Outlined')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Text" description="Outlined, text, raised, rounded, and icon-only commands." [htmlCode]="examples.appearanceItem2.html" [tsCode]="examples.appearance.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button [text]="true" label="Text" variant="secondary" (onClick)="recordAction('Text')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Text danger" description="Outlined, text, raised, rounded, and icon-only commands." [htmlCode]="examples.appearanceItem3.html" [tsCode]="examples.appearance.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button [text]="true" label="Text danger" severity="danger" (onClick)="recordAction('Text danger')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Raised" description="Outlined, text, raised, rounded, and icon-only commands." [htmlCode]="examples.appearanceItem4.html" [tsCode]="examples.appearance.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button [raised]="true" label="Raised" variant="success" (onClick)="recordAction('Raised')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Rounded" description="Outlined, text, raised, rounded, and icon-only commands." [htmlCode]="examples.appearanceItem5.html" [tsCode]="examples.appearance.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button [rounded]="true" label="Rounded" variant="info" (onClick)="recordAction('Rounded')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Button 6" description="Outlined, text, raised, rounded, and icon-only commands." [htmlCode]="examples.appearanceItem6.html" [tsCode]="examples.appearance.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button [rounded]="true" [outlined]="true" icon="heart" variant="danger" ariaLabel="Favorite" (onClick)="recordAction('Favorite')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Button 7" description="Outlined, text, raised, rounded, and icon-only commands." [htmlCode]="examples.appearanceItem7.html" [tsCode]="examples.appearance.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button [rounded]="true" [text]="true" icon="cog" tooltip="Settings" (onClick)="recordAction('Settings')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Link action" description="Outlined, text, raised, rounded, and icon-only commands." [htmlCode]="examples.appearanceItem8.html" [tsCode]="examples.appearance.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button [link]="true" label="Link action" severity="info" (onClick)="recordAction('Link action')" />
          </div>
        </app-example-preview>

                <app-example-preview title="Create" description="Leading, trailing, stacked, and icon-only commands with stable accessible labels." [htmlCode]="examples.iconsItem1.html" [tsCode]="examples.icons.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button label="Create" icon="plus" (onClick)="recordAction('Create')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Next" description="Leading, trailing, stacked, and icon-only commands with stable accessible labels." [htmlCode]="examples.iconsItem2.html" [tsCode]="examples.icons.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button label="Next" icon="arrow-right" iconPos="right" (onClick)="recordAction('Next')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Upload" description="Leading, trailing, stacked, and icon-only commands with stable accessible labels." [htmlCode]="examples.iconsItem3.html" [tsCode]="examples.icons.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button label="Upload" icon="upload" iconPos="top" severity="info" (onClick)="recordAction('Upload')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Archive" description="Leading, trailing, stacked, and icon-only commands with stable accessible labels." [htmlCode]="examples.iconsItem4.html" [tsCode]="examples.icons.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button label="Archive" icon="box" iconPos="bottom" variant="secondary" (onClick)="recordAction('Archive')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Button 5" description="Leading, trailing, stacked, and icon-only commands with stable accessible labels." [htmlCode]="examples.iconsItem5.html" [tsCode]="examples.icons.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button icon="refresh" ariaLabel="Refresh records" tooltip="Refresh records" (onClick)="recordAction('Refresh records')" />
          </div>
        </app-example-preview>

                <app-example-preview title="Small" description="Small, normal, large, loading, disabled, badge, and tooltip states." [htmlCode]="examples.statesItem1.html" [tsCode]="examples.states.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button label="Small" size="small" (onClick)="recordAction('Small')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Normal" description="Small, normal, large, loading, disabled, badge, and tooltip states." [htmlCode]="examples.statesItem2.html" [tsCode]="examples.states.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button label="Normal" (onClick)="recordAction('Normal')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Medium" description="Small, normal, large, loading, disabled, badge, and tooltip states." [htmlCode]="examples.statesItem3.html" [tsCode]="examples.states.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button label="Medium" size="medium" (onClick)="recordAction('Medium')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Large" description="Small, normal, large, loading, disabled, badge, and tooltip states." [htmlCode]="examples.statesItem4.html" [tsCode]="examples.states.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button label="Large" size="large" (onClick)="recordAction('Large')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Load" description="Small, normal, large, loading, disabled, badge, and tooltip states." [htmlCode]="examples.statesItem5.html" [tsCode]="examples.states.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button label="Load" loadingLabel="Saving" icon="sync" [loading]="loading()" (onClick)="runLoadingDemo()" />
          </div>
        </app-example-preview>

        <app-example-preview title="Finish load" description="Small, normal, large, loading, disabled, badge, and tooltip states." [htmlCode]="examples.statesItem6.html" [tsCode]="examples.states.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button label="Finish load" variant="secondary" [outlined]="true" [disabled]="!loading()" (onClick)="finishLoadingDemo()" />
          </div>
        </app-example-preview>

        <app-example-preview title="Disabled" description="Small, normal, large, loading, disabled, badge, and tooltip states." [htmlCode]="examples.statesItem7.html" [tsCode]="examples.states.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button label="Disabled" [disabled]="true" (onClick)="recordAction('Disabled should not fire')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Alerts" description="Small, normal, large, loading, disabled, badge, and tooltip states." [htmlCode]="examples.statesItem8.html" [tsCode]="examples.states.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button label="Alerts" icon="bell" badge="8" badgeSeverity="danger" (onClick)="recordAction('Alerts')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Button 9" description="Small, normal, large, loading, disabled, badge, and tooltip states." [htmlCode]="examples.statesItem9.html" [tsCode]="examples.states.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button
            [label]="pinned() ? 'Pinned' : 'Pin'"
            icon="thumbtack"
            severity="help"
            [outlined]="!pinned()"
            [ariaPressed]="pinned()"
            (onClick)="togglePinned()"
            />
          </div>
        </app-example-preview>

        <app-example-preview title="Finalize quarterly compliance review with notification" description="Small, normal, large, loading, disabled, badge, and tooltip states." [htmlCode]="examples.statesItem10.html" [tsCode]="examples.states.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button
            label="Finalize quarterly compliance review with notification"
            variant="contrast"
            [fullWidth]="true"
            styleClass="is-label-wrap"
            tooltip="Finalize quarterly compliance review with notification"
            (onClick)="recordAction('Long label')"
            />
          </div>
        </app-example-preview>

        <app-example-preview title="Review request" description="Small, normal, large, loading, disabled, badge, and tooltip states." [htmlCode]="examples.statesItem11.html" [tsCode]="examples.states.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button
            buttonId="button-demo-review"
            label="Review request"
            icon="check"
            severity="success"
            [fullWidth]="true"
            ariaControls="button-demo-review-panel"
            [ariaExpanded]="true"
            (onClick)="recordAction('Review request')"
            />
            <span id="button-demo-review-panel" hidden>Review request details are expanded.</span>
          </div>
        </app-example-preview>

        <app-example-preview title="Escalate to supervisor" description="Small, normal, large, loading, disabled, badge, and tooltip states." [htmlCode]="examples.statesItem12.html" [tsCode]="examples.states.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button
            label="Escalate to supervisor"
            icon="send"
            iconPos="right"
            severity="warn"
            [outlined]="true"
            [fullWidth]="true"
            [style]="criticalButtonStyle"
            styleClass="button-demo-critical"
            (onClick)="recordAction('Escalate to supervisor')"
            />
          </div>
        </app-example-preview>
      </app-examples-layout>
    </app-docs-page>
  `,
  styles: [`
    .button-toolbar-demo {
      display: grid;
      gap: 0.75rem;
      width: min(100%, 28rem);
      margin-top: 1rem;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ButtonExamplesComponent {
  protected readonly examples = UIButtonExampleTemplate;
  protected readonly lastAction = signal('None');
  protected readonly loading = signal(false);
  protected readonly pinned = signal(false);
  protected readonly loadingLabel = computed(() => this.loading() ? 'saving' : 'idle');
  protected readonly criticalButtonStyle = { fontWeight: 700 };
  protected readonly sections: DocsPageSection[] = [
    { id: 'examples', label: 'Examples' }
  ];

  protected runLoadingDemo(): void {
    if (this.loading()) {
      return;
    }

    this.lastAction.set('Load started');
    this.loading.set(true);
  }

  protected finishLoadingDemo(): void {
    if (!this.loading()) {
      return;
    }

    this.loading.set(false);
    this.lastAction.set('Load finished');
  }

  protected togglePinned(): void {
    this.pinned.update(value => !value);
    this.lastAction.set(this.pinned() ? 'Pinned' : 'Unpinned');
  }

  protected recordAction(action: string): void {
    this.lastAction.set(action);
  }
}
