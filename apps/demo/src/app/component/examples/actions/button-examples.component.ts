import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { UiButtonComponent } from '@angular-signal-form-design-system/design-system/material/actions/ui-button/ui-button.component';
import { DocsPageComponent, DocsPageSection, DocsPageStat } from '../docs-page/docs-page.component';

@Component({
  selector: 'app-button-examples',
  standalone: true,
  imports: [DocsPageComponent, UiButtonComponent],
  template: `
    <app-docs-page
      kicker="Actions"
      title="Button"
      description="Command surfaces for primary actions, severity actions, icon-only controls, loading, badge, tooltip, and disabled states."
      [sections]="sections"
      [stats]="stats"
    >
      <section id="severity" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Examples</span>
          <h2>Severity Variants</h2>
          <p>Primary, secondary, semantic, and contrast styling.</p>
        </div>
        <div class="example-card">
          <div class="example-preview example-preview--wrap">
            <ui-button label="Primary" />
            <ui-button label="Secondary" variant="secondary" />
            <ui-button label="Success" variant="success" />
            <ui-button label="Info" variant="info" />
            <ui-button label="Warning" variant="warn" />
            <ui-button label="Danger" variant="danger" />
            <ui-button label="Help" variant="help" />
            <ui-button label="Contrast" variant="contrast" />
          </div>
        </div>
      </section>

      <section id="appearance" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Examples</span>
          <h2>Appearances</h2>
          <p>Outlined, text, raised, rounded, and icon-only commands.</p>
        </div>
        <div class="example-card">
          <div class="example-preview example-preview--wrap">
            <ui-button [outlined]="true" label="Outlined" />
            <ui-button [text]="true" label="Text" variant="secondary" />
            <ui-button [raised]="true" label="Raised" variant="success" />
            <ui-button [rounded]="true" label="Rounded" variant="info" />
            <ui-button [rounded]="true" [outlined]="true" icon="pi pi-heart" variant="danger" />
            <ui-button [rounded]="true" [text]="true" icon="pi pi-cog" tooltip="Settings" />
          </div>
        </div>
      </section>

      <section id="states" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Examples</span>
          <h2>Sizes & States</h2>
          <p>Small, normal, large, loading, disabled, badge, and tooltip states.</p>
        </div>
        <div class="example-card">
          <div class="example-preview example-preview--wrap">
            <ui-button label="Small" size="small" />
            <ui-button label="Normal" />
            <ui-button label="Large" size="large" />
            <ui-button label="Load" icon="pi pi-sync" [loading]="loading()" (onClick)="toggleLoading()" />
            <ui-button label="Disabled" [disabled]="true" />
            <ui-button label="Alerts" icon="pi pi-bell" badge="8" badgeSeverity="danger" />
          </div>
        </div>
      </section>
    </app-docs-page>
  `,
  changeDetection: ChangeDetectionStrategy.Eager
})
export class ButtonExamplesComponent {
  protected readonly loading = signal(false);

  protected readonly sections: DocsPageSection[] = [
    { id: 'severity', label: 'Severity' },
    { id: 'appearance', label: 'Appearance' },
    { id: 'states', label: 'States' }
  ];

  protected readonly stats: DocsPageStat[] = [
    { value: '8', label: 'Variants' },
    { value: '4', label: 'Appearances' },
    { value: 'Live', label: 'States' }
  ];

  protected toggleLoading(): void {
    this.loading.update(value => !value);
  }
}
