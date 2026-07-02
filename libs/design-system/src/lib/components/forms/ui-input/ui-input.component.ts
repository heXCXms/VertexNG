import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';
import type { Field, FormValueControl } from '@angular/forms/signals';
import { firstErrorMessage, type UiValidationErrors } from '../form-control.types';

@Component({
  selector: 'ui-input',
  standalone: true,
  templateUrl: './ui-input.component.html',
  styleUrl: './ui-input.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiInputComponent implements FormValueControl<string> {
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
  readonly placeholder = input('');
  readonly required = input(false);
  readonly readonly = input(false);
  readonly type = input<'text' | 'email' | 'password' | 'search' | 'tel' | 'url'>('text');

  readonly focused = output<FocusEvent>();
  readonly blurred = output<FocusEvent>();
  readonly touch = output<void>();

  readonly control = computed(() => this.signalControl()?.() ?? this.field()?.());
  readonly controlValue = computed(() => this.control()?.value() ?? this.value());
  readonly controlDisabled = computed(() => this.control()?.disabled() ?? this.disabled());
  readonly controlReadonly = computed(() => this.control()?.readonly() ?? this.readonly());
  readonly controlRequired = computed(() => this.control()?.required() ?? this.required());
  readonly controlDirty = computed(() => this.control()?.dirty() ?? this.dirty());
  readonly controlTouched = computed(() => this.control()?.touched() ?? this.touched());
  readonly controlInvalid = computed(() => {
    const state = this.control();
    return state?.invalid() ?? (this.invalid() || Boolean(this.error()) || (this.controlRequired() && this.controlValue().trim().length === 0));
  });
  readonly controlErrors = computed(() => this.control()?.errors() ?? this.errors());
  readonly showError = computed(() => (this.controlDirty() || this.controlTouched()) && this.controlInvalid());
  readonly message = computed(() => this.showError()
    ? this.error() || firstErrorMessage(this.controlErrors(), 'This field is required.')
    : this.hint()
  );

  onInput(value: string): void {
    const state = this.control();

    state?.value.set(value);
    state?.markAsDirty();
    this.value.set(value);
  }

  onBlur(event: FocusEvent): void {
    this.control()?.markAsTouched();
    this.touch.emit();
    this.blurred.emit(event);
  }
}
