const exampleTypeScript = `export class NumberPasswordExamplesComponent {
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

  protected isActive(section: string): boolean {
      return this.routeSection === section || this.routeSection === 'all';
    }

  protected showValidation(): void {
      this.demoForm().markAsTouched();
    }
}`;

export const UINumberPasswordExampleTemplate = {
  numberPassword1: { ts: exampleTypeScript },
  numberPassword3: { html: `<div class="field-grid field-grid--single">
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
          </div>`, ts: exampleTypeScript },
  numberPassword4: { ts: exampleTypeScript },
  numberPassword4Item1: { html: `<ui-password [control]="demoForm.noFeedbackPassword" [feedback]="false" label="No Feedback" autocomplete="current-password" />` },
  numberPassword4Item2: { html: `<ui-password [control]="demoForm.strongPassword" feedbackDisplay="inline" label="Strong Sample" autocomplete="new-password" hint="Inline strength panel remains visible" />` },
  numberPassword4Item3: { html: `<ui-password
              [control]="demoForm.filteredPassword"
              [feedback]="false"
              keyFilter="alphanum"
              [maxLength]="12"
              label="Key Filter"
              autocomplete="new-password"
              hint="Alphanumeric only, capped at 12 characters"
              (onValueChange)="passwordEvent.set('Filtered password: ' + ($event || 'empty'))"
            />` },
  numberPassword4Item4: { html: `<ui-password [control]="demoForm.readonlyPassword" [feedback]="false" label="Readonly" autocomplete="current-password" />` },
  numberPassword4Item5: { html: `<ui-password [control]="demoForm.disabledPassword" [feedback]="false" label="Disabled" />` },
  numberPassword1Item1: { html: `<ui-input-number
              [control]="demoForm.age"
              [min]="18"
              [max]="120"
              [allowEmpty]="false"
              [showClear]="true"
              label="Age"
              placeholder="18+"
              hint="Empty or out-of-range values normalize on blur"
              (onValueChange)="numberEvent.set('Age value: ' + ($event === null ? 'empty' : $event))"
            />` },
  numberPassword1Item2: { html: `<ui-input-number
              [control]="demoForm.quantity"
              [min]="0"
              [max]="10"
              [showButtons]="true"
              [showClear]="true"
              label="Quantity"
              hint="Stepper clamps between 0 and 10"
              (onValueChange)="numberEvent.set('Quantity value: ' + ($event === null ? 'empty' : $event))"
            />` },
  numberPassword1Item3: { html: `<ui-input-number [control]="demoForm.price" mode="currency" currency="USD" [useGrouping]="true" [showClear]="true" label="Price" [minFractionDigits]="2" [maxFractionDigits]="2" hint="Currency symbol, keyboard filtering, and two-decimal rounding" />` },
  numberPassword1Item4: { html: `<ui-input-number [control]="demoForm.temperature" [min]="-40" [max]="120" [step]="0.5" [minFractionDigits]="1" [maxFractionDigits]="1" [showButtons]="true" suffix="&#176;F" textAlign="right" label="Temperature" hint="Signed decimal value with half-step rounding" />` },
  numberPassword1Item5: { html: `<ui-input-number [control]="demoForm.discount" [min]="0" [max]="100" suffix="%" textAlign="right" label="Discount" placeholder="0" />` },
  numberPassword1Item6: { html: `<ui-input-number [control]="demoForm.compactScore" inputWidth="sm" textAlign="center" [showButtons]="true" buttonLayout="horizontal" label="Score" />` },
  numberPassword1Item7: { html: `<ui-input-number [control]="demoForm.readonlyQuantity" label="Readonly" />` },
  numberPassword1Item8: { html: `<ui-input-number [control]="demoForm.disabledQuantity" label="Disabled" />` }
} as const;
