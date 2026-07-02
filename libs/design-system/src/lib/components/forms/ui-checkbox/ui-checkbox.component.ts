import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import type { Field, FormValueControl } from '@angular/forms/signals';
import { firstErrorMessage, type UiValidationErrors } from '../form-control.types';

@Component({
  selector: 'ui-checkbox',
  standalone: true,
  templateUrl: './ui-checkbox.component.html',
  styleUrl: './ui-checkbox.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiCheckboxComponent implements FormValueControl<boolean> {
  readonly value = model(false);
  readonly field = input<Field<boolean> | null>(null);
  readonly signalControl = input<Field<boolean> | null>(null);
  readonly disabled = input(false);
  readonly dirty = input(false);
  readonly touched = input(false);
  readonly invalid = input(false);
  readonly errors = input<UiValidationErrors>([]);
  readonly error = input('');
  readonly hint = input('');
  readonly label = input('');
  readonly required = input(false);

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
    ? this.error() || firstErrorMessage(this.controlErrors(), 'This field is required.')
    : this.hint()
  );

  onChange(checked: boolean): void {
    const state = this.control();

    state?.value.set(checked);
    state?.markAsDirty();
    this.value.set(checked);
  }

  onBlur(event: FocusEvent): void {
    this.control()?.markAsTouched();
    this.touch.emit();
    this.blurred.emit(event);
  }
}
