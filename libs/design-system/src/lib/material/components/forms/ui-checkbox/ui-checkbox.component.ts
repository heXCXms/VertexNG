import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatCheckboxChange, MatCheckboxModule } from '@angular/material/checkbox';
import { Field, FormField } from '@angular/forms/signals';
import { fieldErrorMessage, shouldShowErrors } from '../shared/signal-field-control';

@Component({
  selector: 'ui-checkbox',
  standalone: true,
  imports: [FormField, MatCheckboxModule],
  templateUrl: './ui-checkbox.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-checkbox.component.scss'
})
export class UiCheckboxComponent {
  control = input.required<Field<any>>();
  label = input<string>('');
  name = input<string>('');
  checkboxValue = input<any>(true);
  binary = input<boolean>(true);
  trueValue = input<any>(true);
  falseValue = input<any>(false);
  disabled = input<boolean>(false);
  readonly = input<boolean>(false);
  required = input<boolean>(false);
  hint = input<string>('');
  inputId = input<string>(`ui-checkbox-${Math.random().toString(36).substring(7)}`);
  styleClass = input<string>('');
  requiredMessage = input<string>('');

  protected readonly field = computed(() => this.control()());
  protected readonly isRequired = computed(() => this.field().required() || this.required());
  protected readonly isDisabled = computed(() => this.field().disabled() || this.disabled());
  protected readonly useNativeFormField = computed(() =>
    this.binary() &&
    this.checkboxValue() === true &&
    this.trueValue() === true &&
    this.falseValue() === false &&
    !this.disabled() &&
    !this.required() &&
    !this.readonly()
  );
  protected readonly isChecked = computed(() => {
    const value = this.field().value();
    if (!this.binary() && Array.isArray(value)) {
      return value.includes(this.checkboxValue());
    }
    return value === this.trueValue() || value === true;
  });
  protected readonly showErrors = computed(() => shouldShowErrors(this.field()));
  protected readonly errorMessage = computed(() => fieldErrorMessage(this.field(), {
    requiredMessage: this.requiredMessage()
  }));

  handleChange(event: MatCheckboxChange): void {
    if (this.readonly()) {
      event.source.checked = this.isChecked();
      return;
    }

    const nextValue = this.resolveNextValue(event.checked);
    this.field().value.set(nextValue);
    this.field().markAsDirty();
  }

  handleBlur(): void {
    this.field().markAsTouched();
  }

  private resolveNextValue(checked: boolean): any {
    if (this.binary()) {
      return checked ? this.trueValue() : this.falseValue();
    }

    const currentValue = this.field().value();
    const values = Array.isArray(currentValue) ? currentValue : [];
    if (checked) {
      return values.includes(this.checkboxValue()) ? values : [...values, this.checkboxValue()];
    }
    return values.filter(value => value !== this.checkboxValue());
  }
}
