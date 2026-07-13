import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatCheckboxChange, MatCheckboxModule } from '@angular/material/checkbox';
import { Field, FormField } from '@angular/forms/signals';
import { createUiId } from '@vertexng/design-system-types';
import { fieldErrorMessage, shouldShowErrors } from '../shared/signal-field-control';

interface CheckboxRenderView {
  wrapperClasses: string;
  useNativeFormField: boolean;
  inputId: string;
  name: string;
  styleClass: string;
  ariaLabel: string | null;
  describedBy: string | null;
  label: string;
  required: boolean;
  checked: boolean;
  indeterminate: boolean;
  disabled: boolean;
  readonly: boolean;
  showErrors: boolean;
  subscriptId: string | null;
  hint: string;
  errorMessage: string;
}

@Component({
  selector: 'ui-checkbox',
  standalone: true,
  imports: [FormField, MatCheckboxModule],
  templateUrl: './ui-checkbox.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-checkbox.component.scss'
})
export class UiCheckboxComponent {
  control = input.required<Field<unknown>>();
  label = input<string>('');
  name = input<string>('');
  checkboxValue = input<unknown>(true);
  binary = input<boolean>(true);
  trueValue = input<unknown>(true);
  falseValue = input<unknown>(false);
  indeterminate = input<boolean>(false);
  disabled = input<boolean>(false);
  readonly = input<boolean>(false);
  required = input<boolean>(false);
  hint = input<string>('');
  inputId = input<string>(createUiId('ui-checkbox'));
  styleClass = input<string>('');
  ariaLabel = input<string>('');
  ariaDescribedBy = input<string>('');
  requiredMessage = input<string>('');

  valueChange = output<unknown>();
  checkedChange = output<boolean>();
  onBlur = output<void>();

  protected readonly field = computed(() => this.control()());
  protected readonly isRequired = computed(() => this.field().required() || this.required());
  protected readonly isDisabled = computed(() => this.field().disabled() || this.disabled());
  protected readonly isReadonly = computed(() => this.field().readonly() || this.readonly());
  protected readonly useNativeFormField = computed(() =>
    this.binary() &&
    this.checkboxValue() === true &&
    this.trueValue() === true &&
    this.falseValue() === false &&
    !this.indeterminate() &&
    !this.disabled() &&
    !this.required() &&
    !this.readonly() &&
    !this.field().readonly()
  );
  protected readonly isChecked = computed(() => {
    const value = this.field().value();
    if (!this.binary() && Array.isArray(value)) {
      return value.includes(this.checkboxValue());
    }
    return value === this.trueValue() || value === true;
  });
  protected readonly subscriptId = computed(() => this.showErrors() || this.hint() ? `${this.inputId()}-subscript` : null);
  protected readonly describedBy = computed(() => [this.ariaDescribedBy(), this.subscriptId()].filter(Boolean).join(' ') || null);
  protected readonly showErrors = computed(() => shouldShowErrors(this.field()));
  protected readonly errorMessage = computed(() => fieldErrorMessage(this.field(), {
    requiredMessage: this.requiredMessage()
  }));
  protected readonly checkboxView = computed<CheckboxRenderView>(() => {
    const checked = this.isChecked();
    const indeterminate = this.indeterminate() && !checked;
    const disabled = this.isDisabled();
    const readonly = this.isReadonly();
    const required = this.isRequired();
    const showErrors = this.showErrors();

    return {
      wrapperClasses: [
        'ui-checkbox-wrapper',
        checked ? 'is-checked' : '',
        indeterminate ? 'is-indeterminate' : '',
        disabled ? 'is-disabled' : '',
        readonly ? 'is-readonly' : '',
        required ? 'is-required' : '',
        showErrors ? 'is-invalid' : ''
      ].filter(Boolean).join(' '),
      useNativeFormField: this.useNativeFormField(),
      inputId: this.inputId(),
      name: this.name(),
      styleClass: this.styleClass(),
      ariaLabel: this.ariaLabel() || null,
      describedBy: this.describedBy(),
      label: this.label(),
      required,
      checked,
      indeterminate,
      disabled,
      readonly,
      showErrors,
      subscriptId: this.subscriptId(),
      hint: this.hint(),
      errorMessage: this.errorMessage()
    };
  });

  handleChange(event: MatCheckboxChange): void {
    if (this.isReadonly()) {
      event.source.checked = this.isChecked();
      return;
    }

    const nextValue = this.resolveNextValue(event.checked);
    this.field().value.set(nextValue);
    this.field().markAsDirty();
    this.valueChange.emit(nextValue);
    this.checkedChange.emit(event.checked);
  }

  handleNativeChange(event: MatCheckboxChange): void {
    this.valueChange.emit(this.resolveNextValue(event.checked));
    this.checkedChange.emit(event.checked);
  }

  handleBlur(): void {
    this.field().markAsTouched();
    this.onBlur.emit();
  }

  private resolveNextValue(checked: boolean): unknown {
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
