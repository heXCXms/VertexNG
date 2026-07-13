import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { disabled, form, max, min, minLength, readonly as readonlyField, required } from '@angular/forms/signals';
import { ActivatedRoute } from '@angular/router';
import { UiInputNumberComponent } from '@vertexng/design-system/material/forms/ui-number/ui-number.component';
import { UiPasswordComponent } from '@vertexng/design-system/material/forms/ui-password/ui-password.component';
import { DocsPageComponent, DocsPageSection } from '../docs-page/docs-page.component';
import { ExamplePreviewComponent } from '../shared/example-preview.component';
import { ExamplesLayoutComponent } from '../shared/examples-layout.component';
import { UINumberPasswordExampleTemplate } from './number-password-example-preview';

interface NumberPasswordModel {
  age: number | null;
  quantity: number | null;
  discount: number | null;
  disabledQuantity: number | null;
  price: number | null;
  temperature: number | null;
  compactScore: number | null;
  readonlyQuantity: number | null;
  password: string;
  noFeedbackPassword: string;
  strongPassword: string;
  filteredPassword: string;
  readonlyPassword: string;
  disabledPassword: string;
}

@Component({
  selector: 'app-number-password-examples',
  standalone: true,
  imports: [DocsPageComponent, UiInputNumberComponent, UiPasswordComponent, ExamplePreviewComponent, ExamplesLayoutComponent],
  template: `
    <app-docs-page
      kicker="Forms"
      [title]="pageTitle()"
      [description]="pageDescription()"
      [sections]="sections()"
    >
      @if (isActive('number')) {
      <app-examples-layout [columns]="2"
        id="number"
        kicker="Examples"
        title="Number Inputs"
        description="Min, max, step buttons, currency prefix, and disabled examples."
      >
                <app-example-preview title="Age" description="Min, max, step buttons, currency prefix, and disabled examples." [htmlCode]="examples.numberPassword1Item1.html" [tsCode]="examples.numberPassword1.ts">
          <div preview class="field-grid">
            <ui-input-number
            [control]="demoForm.age"
            [min]="18"
            [max]="120"
            [allowEmpty]="false"
            [showClear]="true"
            label="Age"
            placeholder="18+"
            hint="Empty or out-of-range values normalize on blur"
            (onValueChange)="numberEvent.set('Age value: ' + ($event === null ? 'empty' : $event))"
            />
          </div>
        </app-example-preview>

        <app-example-preview title="Quantity" description="Min, max, step buttons, currency prefix, and disabled examples." [htmlCode]="examples.numberPassword1Item2.html" [tsCode]="examples.numberPassword1.ts">
          <div preview class="field-grid">
            <ui-input-number
            [control]="demoForm.quantity"
            [min]="0"
            [max]="10"
            [showButtons]="true"
            [showClear]="true"
            label="Quantity"
            hint="Stepper clamps between 0 and 10"
            (onValueChange)="numberEvent.set('Quantity value: ' + ($event === null ? 'empty' : $event))"
            />
          </div>
        </app-example-preview>

        <app-example-preview title="Price" description="Min, max, step buttons, currency prefix, and disabled examples." [htmlCode]="examples.numberPassword1Item3.html" [tsCode]="examples.numberPassword1.ts">
          <div preview class="field-grid">
            <ui-input-number [control]="demoForm.price" mode="currency" currency="USD" [useGrouping]="true" [showClear]="true" label="Price" [minFractionDigits]="2" [maxFractionDigits]="2" hint="Currency symbol, keyboard filtering, and two-decimal rounding" />
          </div>
        </app-example-preview>

        <app-example-preview title="Temperature" description="Min, max, step buttons, currency prefix, and disabled examples." [htmlCode]="examples.numberPassword1Item4.html" [tsCode]="examples.numberPassword1.ts">
          <div preview class="field-grid">
            <ui-input-number [control]="demoForm.temperature" [min]="-40" [max]="120" [step]="0.5" [minFractionDigits]="1" [maxFractionDigits]="1" [showButtons]="true" suffix="&#176;F" textAlign="right" label="Temperature" hint="Signed decimal value with half-step rounding" />
          </div>
        </app-example-preview>

        <app-example-preview title="Discount" description="Min, max, step buttons, currency prefix, and disabled examples." [htmlCode]="examples.numberPassword1Item5.html" [tsCode]="examples.numberPassword1.ts">
          <div preview class="field-grid">
            <ui-input-number [control]="demoForm.discount" [min]="0" [max]="100" suffix="%" textAlign="right" label="Discount" placeholder="0" />
          </div>
        </app-example-preview>

        <app-example-preview title="Score" description="Min, max, step buttons, currency prefix, and disabled examples." [htmlCode]="examples.numberPassword1Item6.html" [tsCode]="examples.numberPassword1.ts">
          <div preview class="field-grid">
            <ui-input-number [control]="demoForm.compactScore" inputWidth="sm" textAlign="center" [showButtons]="true" buttonLayout="horizontal" label="Score" />
          </div>
        </app-example-preview>

        <app-example-preview title="Readonly" description="Min, max, step buttons, currency prefix, and disabled examples." [htmlCode]="examples.numberPassword1Item7.html" [tsCode]="examples.numberPassword1.ts">
          <div preview class="field-grid">
            <ui-input-number [control]="demoForm.readonlyQuantity" label="Readonly" />
          </div>
        </app-example-preview>

        <app-example-preview title="Disabled" description="Min, max, step buttons, currency prefix, and disabled examples." [htmlCode]="examples.numberPassword1Item8.html" [tsCode]="examples.numberPassword1.ts">
          <div preview class="field-grid">
            <ui-input-number [control]="demoForm.disabledQuantity" label="Disabled" />
          </div>
        </app-example-preview>
      </app-examples-layout>
      }

      @if (isActive('password')) {
      <app-examples-layout [columns]="2"
        id="password"
        kicker="Examples"
        title="Password"
        description="Feedback, no-feedback, disabled, and validation states."
      >
        <app-example-preview title="Password" description="Feedback, no-feedback, disabled, and validation states." [htmlCode]="examples.numberPassword3.html" [tsCode]="examples.numberPassword3.ts">
          <div preview>
          <div class="field-grid field-grid--single">
            <ui-password
              [control]="demoForm.password"
              feedbackDisplay="popup"
              label="Required Password"
              placeholder="Use at least 8 characters"
              hint="Focus to review password strength"
              autocomplete="new-password"
              feedbackHeading="Security score"
              lengthRequirementLabel="Minimum 8 characters"
              [required]="true"
              requiredMessage="Password is required"
              (onValueChange)="passwordEvent.set($event ? 'Password length: ' + $event.length : 'Password cleared')"
            />
            <div class="example-preview example-preview--wrap">
              <span class="docs-status-chip">Password: {{ passwordEvent() }}</span>
            </div>
          </div>

          </div>
        </app-example-preview>
                <app-example-preview title="No Feedback" description="Feedback, no-feedback, disabled, and validation states." [htmlCode]="examples.numberPassword4Item1.html" [tsCode]="examples.numberPassword4.ts">
          <div preview class="field-grid">
            <ui-password [control]="demoForm.noFeedbackPassword" [feedback]="false" label="No Feedback" autocomplete="current-password" />
          </div>
        </app-example-preview>

        <app-example-preview title="Strong Sample" description="Feedback, no-feedback, disabled, and validation states." [htmlCode]="examples.numberPassword4Item2.html" [tsCode]="examples.numberPassword4.ts">
          <div preview class="field-grid">
            <ui-password [control]="demoForm.strongPassword" feedbackDisplay="inline" label="Strong Sample" autocomplete="new-password" hint="Inline strength panel remains visible" />
          </div>
        </app-example-preview>

        <app-example-preview title="Key Filter" description="Feedback, no-feedback, disabled, and validation states." [htmlCode]="examples.numberPassword4Item3.html" [tsCode]="examples.numberPassword4.ts">
          <div preview class="field-grid">
            <ui-password
            [control]="demoForm.filteredPassword"
            [feedback]="false"
            keyFilter="alphanum"
            [maxLength]="12"
            label="Key Filter"
            autocomplete="new-password"
            hint="Alphanumeric only, capped at 12 characters"
            (onValueChange)="passwordEvent.set('Filtered password: ' + ($event || 'empty'))"
            />
          </div>
        </app-example-preview>

        <app-example-preview title="Readonly" description="Feedback, no-feedback, disabled, and validation states." [htmlCode]="examples.numberPassword4Item4.html" [tsCode]="examples.numberPassword4.ts">
          <div preview class="field-grid">
            <ui-password [control]="demoForm.readonlyPassword" [feedback]="false" label="Readonly" autocomplete="current-password" />
          </div>
        </app-example-preview>

        <app-example-preview title="Disabled" description="Feedback, no-feedback, disabled, and validation states." [htmlCode]="examples.numberPassword4Item5.html" [tsCode]="examples.numberPassword4.ts">
          <div preview class="field-grid">
            <ui-password [control]="demoForm.disabledPassword" [feedback]="false" label="Disabled" />
          </div>
        </app-example-preview>
      </app-examples-layout>
      }
    </app-docs-page>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NumberPasswordExamplesComponent {
  protected readonly examples = UINumberPasswordExampleTemplate;

  private readonly route = inject(ActivatedRoute);
  private readonly routeSection = this.route.snapshot.routeConfig?.path?.split('/').pop() ?? 'all';
  protected readonly model = signal<NumberPasswordModel>({
    age: null,
    quantity: 1,
    discount: 15,
    disabledQuantity: 1,
    price: 49,
    temperature: -4.5,
    compactScore: 3,
    readonlyQuantity: 7,
    password: 'Secure7#Vault',
    noFeedbackPassword: 'StoredPass7',
    strongPassword: 'Secur3#Vault',
    filteredPassword: 'Alpha123',
    readonlyPassword: 'ReadonlyPass9',
    disabledPassword: 'Disabled'
  });

  protected readonly passwordEvent = signal('Waiting for input');
  protected readonly numberEvent = signal('Waiting for input');

  protected readonly demoForm = form(this.model, path => {
    min(path.age, 18, { message: 'Age must be 18 or above' });
    max(path.age, 120, { message: 'Age must be 120 or below' });
    min(path.quantity, 0, { message: 'Quantity cannot be negative' });
    max(path.quantity, 10, { message: 'Quantity cannot exceed 10' });
    min(path.discount, 0, { message: 'Discount cannot be negative' });
    max(path.discount, 100, { message: 'Discount cannot exceed 100' });
    min(path.temperature, -40, { message: 'Temperature is below range' });
    max(path.temperature, 120, { message: 'Temperature is above range' });
    required(path.password, { message: 'Password is required' });
    minLength(path.password, 8, { message: 'Use at least 8 characters' });
    minLength(path.noFeedbackPassword, 8, { message: 'Use at least 8 characters' });
    minLength(path.strongPassword, 8, { message: 'Use at least 8 characters' });
    minLength(path.filteredPassword, 8, { message: 'Use at least 8 characters' });
    readonlyField(path.readonlyQuantity, { when: () => true });
    readonlyField(path.readonlyPassword, { when: () => true });
    disabled(path.disabledQuantity, { when: () => true });
    disabled(path.disabledPassword, { when: () => true });
  });

  private readonly allSections: DocsPageSection[] = [
    { id: 'number', label: 'Number' },
    { id: 'password', label: 'Password' }
  ];

  protected readonly pageTitle = computed(() => this.allSections.find(section => section.id === this.routeSection)?.label ?? 'Number & Password');

  protected readonly pageDescription = computed(() => {
    const descriptions: Record<string, string> = {
      number: 'Numeric fields with min, max, step buttons, currency prefix, and disabled examples.',
      password: 'Password controls with feedback, no-feedback, disabled, and validation states.'
    };

    return descriptions[this.routeSection] ?? 'Numeric and password controls backed by Angular signal forms.';
  });

  protected readonly sections = computed<DocsPageSection[]>(() => this.allSections.filter(section => this.isActive(section.id)));

  protected isActive(section: string): boolean {
    return this.routeSection === section || this.routeSection === 'all';
  }

  protected showValidation(): void {
    this.demoForm().markAsTouched();
  }
}
