import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { disabled, form, max, min, minLength, required } from '@angular/forms/signals';
import { UiInputNumberComponent } from '@angular-signal-form-design-system/design-system/material/forms/ui-number/ui-number.component';
import { UiPasswordComponent } from '@angular-signal-form-design-system/design-system/material/forms/ui-password/ui-password.component';
import { DocsPageComponent, DocsPageSection, DocsPageStat } from '../docs-page/docs-page.component';

interface NumberPasswordModel {
  age: number | null;
  quantity: number | null;
  disabledQuantity: number | null;
  price: number | null;
  password: string;
  disabledPassword: string;
}

@Component({
  selector: 'app-number-password-examples',
  standalone: true,
  imports: [DocsPageComponent, UiInputNumberComponent, UiPasswordComponent],
  template: `
    <app-docs-page
      kicker="Forms"
      title="Number & Password"
      description="Numeric fields and password controls backed by Angular signal forms."
      [sections]="sections"
      [stats]="stats"
    >
      <section id="number" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Examples</span>
          <h2>Number Inputs</h2>
          <p>Min, max, step buttons, currency prefix, and disabled examples.</p>
        </div>
        <div class="example-card">
          <div class="field-grid">
            <ui-input-number [control]="demoForm.age" [min]="18" [max]="120" label="Age" placeholder="18+" hint="Validated by min and max rules" />
            <ui-input-number [control]="demoForm.quantity" [min]="0" [showButtons]="true" label="Quantity" />
            <ui-input-number [control]="demoForm.price" currency="USD" label="Price" [minFractionDigits]="2" [maxFractionDigits]="2" />
            <ui-input-number [control]="demoForm.disabledQuantity" label="Disabled" />
          </div>
        </div>
      </section>

      <section id="password" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Examples</span>
          <h2>Password</h2>
          <p>Feedback, no-feedback, disabled, and validation states.</p>
        </div>
        <div class="example-card">
          <div class="field-grid">
            <ui-password [control]="demoForm.password" [feedback]="true" label="Password" placeholder="Use at least 8 characters" />
            <ui-password [control]="demoForm.password" [feedback]="false" label="No Feedback" />
            <ui-password [control]="demoForm.disabledPassword" label="Disabled" />
          </div>
        </div>
      </section>
    </app-docs-page>
  `,
  changeDetection: ChangeDetectionStrategy.Eager
})
export class NumberPasswordExamplesComponent {
  protected readonly model = signal<NumberPasswordModel>({
    age: null,
    quantity: 1,
    disabledQuantity: 1,
    price: 49,
    password: '',
    disabledPassword: 'Disabled'
  });

  protected readonly demoForm = form(this.model, path => {
    min(path.age, 18, { message: 'Age must be 18 or above' });
    max(path.age, 120, { message: 'Age must be 120 or below' });
    required(path.password, { message: 'Password is required' });
    minLength(path.password, 8, { message: 'Use at least 8 characters' });
    disabled(path.disabledQuantity, { when: () => true });
    disabled(path.disabledPassword, { when: () => true });
  });

  protected readonly sections: DocsPageSection[] = [
    { id: 'number', label: 'Number' },
    { id: 'password', label: 'Password' }
  ];

  protected readonly stats: DocsPageStat[] = [
    { value: 'Min', label: 'Max' },
    { value: 'Step', label: 'Buttons' },
    { value: 'Secure', label: 'Input' }
  ];
}
