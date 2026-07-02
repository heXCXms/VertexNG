import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { form, required } from '@angular/forms/signals';
import { UiCheckboxComponent } from '@angular-signal-form-design-system/design-system/material/forms/ui-checkbox/ui-checkbox.component';
import { CheckboxOption, UiCheckboxGroupComponent } from '@angular-signal-form-design-system/design-system/material/forms/ui-checkbox-group/ui-checkbox-group.component';
import { UiRadioComponent } from '@angular-signal-form-design-system/design-system/material/forms/ui-radio/ui-radio.component';
import { RadioOption, UiRadioGroupComponent } from '@angular-signal-form-design-system/design-system/material/forms/ui-radio-group/ui-radio-group.component';
import { UiSliderComponent } from '@angular-signal-form-design-system/design-system/material/forms/ui-slider/ui-slider.component';
import { UiToggleComponent } from '@angular-signal-form-design-system/design-system/material/forms/ui-toggle/ui-toggle.component';
import { DocsPageComponent, DocsPageSection, DocsPageStat } from '../docs-page/docs-page.component';

interface ChoiceModel {
  acceptTerms: boolean;
  newsletter: boolean;
  features: string[];
  size: string;
  priority: string;
  notifications: boolean;
  volume: number;
}

@Component({
  selector: 'app-choice-controls-examples',
  standalone: true,
  imports: [DocsPageComponent, UiCheckboxComponent, UiCheckboxGroupComponent, UiRadioComponent, UiRadioGroupComponent, UiSliderComponent, UiToggleComponent],
  template: `
    <app-docs-page
      kicker="Forms"
      title="Choice Controls"
      description="Checkbox, checkbox group, radio, radio group, toggle, and slider examples."
      [sections]="sections"
      [stats]="stats"
    >
      <section id="checkbox" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Examples</span>
          <h2>Checkbox</h2>
          <p>Boolean fields and grouped choices.</p>
        </div>
        <div class="example-card">
          <div class="choice-stack">
            <ui-checkbox [control]="demoForm.acceptTerms" label="Accept terms" hint="Required boolean field" />
            <ui-checkbox [control]="demoForm.newsletter" label="Subscribe to newsletter" />
            <ui-checkbox-group [control]="demoForm.features" [options]="featureOptions" label="Enabled Features" layout="horizontal" />
          </div>
        </div>
      </section>

      <section id="radio" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Examples</span>
          <h2>Radio</h2>
          <p>Radio group plus individual radio controls bound to the same field.</p>
        </div>
        <div class="example-card">
          <div class="choice-stack">
            <ui-radio-group [control]="demoForm.priority" [options]="priorityOptions" label="Priority" layout="horizontal" />
            <div class="inline-radios">
              <ui-radio [control]="demoForm.size" name="size-inline" radioValue="sm" label="Small" />
              <ui-radio [control]="demoForm.size" name="size-inline" radioValue="md" label="Medium" />
              <ui-radio [control]="demoForm.size" name="size-inline" radioValue="lg" label="Large" />
            </div>
          </div>
        </div>
      </section>

      <section id="toggle-slider" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Examples</span>
          <h2>Toggle & Slider</h2>
          <p>Boolean and numeric interaction controls.</p>
        </div>
        <div class="example-card">
          <div class="choice-stack">
            <ui-toggle [control]="demoForm.notifications" label="Enable notifications" hint="Signal boolean toggle" />
            <ui-slider [control]="demoForm.volume" [min]="0" [max]="100" label="Volume" hint="Drag to update signal form value" />
          </div>
        </div>
      </section>
    </app-docs-page>
  `,
  changeDetection: ChangeDetectionStrategy.Eager
})
export class ChoiceControlsExamplesComponent {
  protected readonly model = signal<ChoiceModel>({
    acceptTerms: false,
    newsletter: true,
    features: [],
    size: '',
    priority: 'medium',
    notifications: true,
    volume: 45
  });

  protected readonly demoForm = form(this.model, path => {
    required(path.acceptTerms, { message: 'Accept the terms to continue' });
    required(path.size, { message: 'Choose a size' });
  });

  protected readonly featureOptions: CheckboxOption[] = [
    { label: 'Audit trail', value: 'audit' },
    { label: 'Notifications', value: 'notifications' },
    { label: 'Auto save', value: 'autosave' },
    { label: 'Analytics', value: 'analytics' }
  ];

  protected readonly priorityOptions: RadioOption[] = [
    { label: 'Low', value: 'low' },
    { label: 'Medium', value: 'medium' },
    { label: 'High', value: 'high' },
    { label: 'Critical', value: 'critical', disabled: true }
  ];

  protected readonly sections: DocsPageSection[] = [
    { id: 'checkbox', label: 'Checkbox' },
    { id: 'radio', label: 'Radio' },
    { id: 'toggle-slider', label: 'Toggle & Slider' }
  ];

  protected readonly stats: DocsPageStat[] = [
    { value: 'Bool', label: 'Fields' },
    { value: 'Group', label: 'Choices' },
    { value: 'Range', label: 'Slider' }
  ];
}
