import { Directive, computed, input, model, output } from '@angular/core';
import type { Field } from '@angular/forms/signals';
import { BaseComponent } from './base-component';

@Directive()
export abstract class BaseFormControl<TValue> extends BaseComponent {
  readonly value = model<TValue | null>(null);
  readonly field = input<Field<TValue> | null>(null);
  readonly required = input(false);
  readonly readonly = input(false);
  readonly placeholder = input('');
  readonly labelKey = input('');
  readonly hintKey = input('');
  readonly errorKey = input('');

  readonly focused = output<FocusEvent>();
  readonly blurred = output<FocusEvent>();

  readonly isDisabled = computed(() => this.disabled());
  readonly isInvalid = computed(() => Boolean(this.errorKey()));

  setValue(value: TValue | null): void {
    this.value.set(value);
  }
}
