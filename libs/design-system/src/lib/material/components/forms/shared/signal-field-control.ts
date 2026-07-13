import { computed, Signal } from '@angular/core';
import { Field, FieldState, ValidationError } from '@angular/forms/signals';

export type UiField<T> = Field<T>;

export interface UiFieldMessageOptions {
  requiredMessage?: string;
  minMessage?: string;
  maxMessage?: string;
  minLengthMessage?: string;
  maxLengthMessage?: string;
  patternMessage?: string;
  customMessages?: Record<string, string>;
}

export interface UiCompositeFieldState<T> {
  value: Signal<T>;
  disabled: Signal<boolean>;
  readonly: Signal<boolean>;
  required: Signal<boolean>;
  invalid: Signal<boolean>;
  touched: Signal<boolean>;
  dirty: Signal<boolean>;
  showErrors: Signal<boolean>;
  setValue(value: T): void;
  touch(): void;
  dirtyValue(): void;
}

export function createCompositeFieldState<T>(control: Signal<UiField<T>>): UiCompositeFieldState<T> {
  const state = computed(() => control()());
  return {
    value: computed(() => state().value()),
    disabled: computed(() => state().disabled()),
    readonly: computed(() => state().readonly()),
    required: computed(() => state().required()),
    invalid: computed(() => state().invalid()),
    touched: computed(() => state().touched()),
    dirty: computed(() => state().dirty()),
    showErrors: computed(() => shouldShowErrors(state())),
    setValue: value => state().value.set(value),
    touch: () => state().markAsTouched(),
    dirtyValue: () => state().markAsDirty()
  };
}

export function fieldState<T>(control: UiField<T>): FieldState<T> {
  return control();
}

export function shouldShowErrors<T>(field: FieldState<T>): boolean {
  return field.invalid() && (field.dirty() || field.touched());
}

export function hasFieldError<T>(field: FieldState<T>, kind: string): boolean {
  return Boolean(field.getError(kind));
}

export function firstFieldError<T>(field: FieldState<T>): ValidationError.WithFieldTree | undefined {
  return field.errors()[0];
}

export function createFieldState<T>(control: Signal<UiField<T>>): Signal<FieldState<T>> {
  return computed(() => control()());
}

export function fieldValueLength(value: unknown): number {
  if (typeof value === 'string' || Array.isArray(value)) {
    return value.length;
  }
  if (value == null) {
    return 0;
  }
  return String(value).length;
}

export function fieldErrorMessage<T>(field: FieldState<T>, options: UiFieldMessageOptions = {}): string {
  const error = firstFieldError(field);
  if (!error || !shouldShowErrors(field)) {
    return '';
  }

  const signalMessage = resolveSignalErrorMessage(error);
  const customMessage = options.customMessages?.[error.kind] ?? '';

  if (hasFieldError(field, 'required')) {
    return options.requiredMessage || signalMessage || customMessage || 'This field is required';
  }
  if (hasFieldError(field, 'min')) {
    return options.minMessage || signalMessage || customMessage || 'Minimum value is not met';
  }
  if (hasFieldError(field, 'max')) {
    return options.maxMessage || signalMessage || customMessage || 'Maximum value is exceeded';
  }
  if (hasFieldError(field, 'minlength') || hasFieldError(field, 'minLength')) {
    return options.minLengthMessage || signalMessage || customMessage || 'Minimum length is not met';
  }
  if (hasFieldError(field, 'maxlength') || hasFieldError(field, 'maxLength')) {
    return options.maxLengthMessage || signalMessage || customMessage || 'Maximum length is exceeded';
  }
  if (hasFieldError(field, 'pattern')) {
    return options.patternMessage || signalMessage || customMessage || 'Invalid format';
  }

  return signalMessage || customMessage || 'Invalid value';
}

function resolveSignalErrorMessage(error: ValidationError.WithFieldTree): string {
  const maybeMessage = (error as { message?: unknown }).message;
  return typeof maybeMessage === 'string' ? maybeMessage : '';
}
