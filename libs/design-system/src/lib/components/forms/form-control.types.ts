import { TemplateRef } from '@angular/core';
import type { ValidationError } from '@angular/forms/signals';

export interface UiFormOption<TValue = string> {
  label: string;
  value: TValue;
  disabled?: boolean;
  description?: string;
}

export type UiOptionApiFn<TValue = string> = (
  query: string
) => Promise<readonly UiFormOption<TValue>[]> | readonly UiFormOption<TValue>[];

export type UiOptionTemplate<TValue = string> = TemplateRef<{
  $implicit: UiFormOption<TValue>;
  option: UiFormOption<TValue>;
}>;

export type UiValidationErrors = readonly ValidationError.WithOptionalFieldTree[];

export function firstErrorMessage(errors: UiValidationErrors | undefined, fallback: string): string {
  return errors?.[0]?.message || fallback;
}
