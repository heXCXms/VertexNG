import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { disabled, form, minLength, pattern, required } from '@angular/forms/signals';
import { UiInputComponent } from '@angular-signal-form-design-system/design-system/material/forms/ui-input/ui-input.component';
import { DocsPageComponent, DocsPageSection, DocsPageStat } from '../docs-page/docs-page.component';

interface TextInputModel {
  name: string;
  email: string;
  search: string;
  disabledSearch: string;
  code: string;
}

@Component({
  selector: 'app-text-inputs-examples',
  standalone: true,
  imports: [DocsPageComponent, UiInputComponent],
  template: `
    <app-docs-page
      kicker="Forms"
      title="Text Inputs"
      description="Signal-form text inputs for basic fields, icons, helper text, readonly, disabled, and invalid states."
      [sections]="sections"
      [stats]="stats"
    >
      <section id="basic" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Examples</span>
          <h2>Basic</h2>
          <p>Each input receives a signal form field through <code>[control]</code>.</p>
        </div>
        <div class="example-card">
          <div class="field-grid">
            <ui-input [control]="demoForm.name" label="Full Name" placeholder="Enter your full name" hint="Required with min length validation" />
            <ui-input [control]="demoForm.email" label="Email Address" leftIcon="pi pi-envelope" placeholder="example@mail.com" />
            <ui-input [control]="demoForm.search" label="Search" leftIcon="pi pi-search" placeholder="Search records" />
          </div>
        </div>
      </section>

      <section id="states" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Examples</span>
          <h2>States</h2>
          <p>Readonly, disabled, maxlength, and forced validation.</p>
        </div>
        <div class="example-card">
          <div class="field-grid">
            <ui-input [control]="demoForm.name" [readonly]="true" label="Read Only" />
            <ui-input [control]="demoForm.disabledSearch" label="Disabled" placeholder="Cannot edit" />
            <ui-input [control]="demoForm.code" [maxLength]="10" label="Short Code" placeholder="Max 10 characters" hint="Limited to 10 characters" />
          </div>
          <div class="example-preview example-preview--wrap">
            <button class="docs-native-button" type="button" (click)="showValidation()">Show validation</button>
          </div>
        </div>
      </section>
    </app-docs-page>
  `,
  changeDetection: ChangeDetectionStrategy.Eager
})
export class TextInputsExamplesComponent {
  protected readonly model = signal<TextInputModel>({
    name: '',
    email: '',
    search: '',
    disabledSearch: 'Cannot edit',
    code: ''
  });

  protected readonly demoForm = form(this.model, path => {
    required(path.name, { message: 'Name is required' });
    minLength(path.name, 2, { message: 'Use at least 2 characters' });
    required(path.email, { message: 'Email is required' });
    pattern(path.email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/, { message: 'Enter a valid email address' });
    disabled(path.disabledSearch, { when: () => true });
  });

  protected readonly sections: DocsPageSection[] = [
    { id: 'basic', label: 'Basic' },
    { id: 'states', label: 'States' }
  ];

  protected readonly stats: DocsPageStat[] = [
    { value: 'Field', label: 'API' },
    { value: 'Mat', label: 'Hints' },
    { value: 'Live', label: 'Errors' }
  ];

  protected showValidation(): void {
    this.demoForm().markAsTouched();
  }
}
