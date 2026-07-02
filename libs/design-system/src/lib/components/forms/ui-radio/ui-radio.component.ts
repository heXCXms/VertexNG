import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import type { Field, FormValueControl } from '@angular/forms/signals';
import { firstErrorMessage, type UiFormOption, type UiValidationErrors } from '../form-control.types';

@Component({
  selector: 'ui-radio',
  standalone: true,
  templateUrl: './ui-radio.component.html',
  styleUrl: './ui-radio.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiRadioComponent implements FormValueControl<string> {
  readonly value = model('');
  readonly field = input<Field<string> | null>(null);
  readonly signalControl = input<Field<string> | null>(null);
  readonly disabled = input(false);
  readonly dirty = input(false);
  readonly touched = input(false);
  readonly invalid = input(false);
  readonly errors = input<UiValidationErrors>([]);
  readonly error = input('');
  readonly hint = input('');
  readonly label = input('');
  readonly required = input(false);
  readonly name = input(`ui-radio-${Math.random().toString(36).slice(2)}`);
  readonly options = input<readonly UiFormOption[]>([]);

  readonly focused = output<FocusEvent>();
  readonly blurred = output<FocusEvent>();
  readonly touch = output<void>();

  readonly control = computed(() => this.signalControl()?.() ?? this.field()?.());
  readonly controlValue = computed(() => this.control()?.value() ?? this.value());
  readonly controlDisabled = computed(() => this.control()?.disabled() ?? this.disabled());
  readonly controlRequired = computed(() => this.control()?.required() ?? this.required());
  readonly controlDirty = computed(() => this.control()?.dirty() ?? this.dirty());
  readonly controlTouched = computed(() => this.control()?.touched() ?? this.touched());
  readonly controlInvalid = computed(() => {
    const state = this.control();
    return state?.invalid() ?? (this.invalid() || Boolean(this.error()) || (this.controlRequired() && !this.controlValue()));
  });
  readonly controlErrors = computed(() => this.control()?.errors() ?? this.errors());
  readonly showError = computed(() => (this.controlDirty() || this.controlTouched()) && this.controlInvalid());
  readonly message = computed(() => this.showError()
    ? this.error() || firstErrorMessage(this.controlErrors(), 'Please select a value.')
    : this.hint()
  );

  selectOption(option: UiFormOption): void {
    if (this.controlDisabled() || option.disabled) {
      return;
    }

    const nextValue = String(option.value);
    const state = this.control();

    state?.value.set(nextValue);
    state?.markAsDirty();
    this.value.set(nextValue);
  }

  onBlur(event: FocusEvent): void {
    this.control()?.markAsTouched();
    this.touch.emit();
    this.blurred.emit(event);
  }
}
