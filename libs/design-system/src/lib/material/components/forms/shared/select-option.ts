import { readOptionProperty } from './option-property';

export type UiSelectOptionValue = string | number | boolean | null | Record<string, unknown>;

export interface UiSelectOption {
  label: string;
  value: UiSelectOptionValue;
  disabled?: boolean;
  icon?: string;
  description?: string;
  [key: string]: unknown;
}

export type UiSelectOptionInput = UiSelectOption | UiSelectOptionValue;

export interface UiSelectOptionKeys {
  label: string;
  value: string;
  disabled: string;
  description: string;
}

export interface UiSelectViewOption {
  label: string;
  value: UiSelectOptionValue;
  disabled: boolean;
  icon: string;
  description: string;
  trackId: string;
}

export function normalizeSelectOption(
  option: UiSelectOptionInput,
  index: number,
  keys: UiSelectOptionKeys
): UiSelectViewOption {
  const label = resolveOptionString(option, keys.label, option);
  const value = resolveOptionValue(option, keys.value);

  return {
    label,
    value,
    disabled: resolveOptionBoolean(option, keys.disabled),
    icon: resolveOptionString(option, 'icon', ''),
    description: resolveOptionString(option, keys.description, ''),
    trackId: `${index}:${String(value)}:${label}`
  };
}

export function optionMatchesQuery(option: UiSelectViewOption, query: string): boolean {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) {
    return true;
  }

  return `${option.label} ${option.description}`.toLowerCase().includes(normalizedQuery);
}

export function valuesEqual(left: UiSelectOptionValue, right: unknown): boolean {
  return left === right;
}

export function hasSelectValue(value: unknown): boolean {
  return value != null && value !== '';
}

function resolveOptionValue(option: UiSelectOptionInput, key: string): UiSelectOptionValue {
  const property = optionProperty(option, key);
  if (isOptionValue(property)) {
    return property;
  }

  return isOptionValue(option) ? option : null;
}

function resolveOptionString(option: UiSelectOptionInput, key: string, fallback: unknown): string {
  const property = optionProperty(option, key);
  const value = property ?? fallback;
  return value == null || typeof value === 'object' ? '' : String(value);
}

function resolveOptionBoolean(option: UiSelectOptionInput, key: string): boolean {
  return optionProperty(option, key) === true;
}

function optionProperty(option: UiSelectOptionInput, key: string): unknown {
  return readOptionProperty(option, key);
}

function isOptionValue(value: unknown): value is UiSelectOptionValue {
  const type = typeof value;
  return value == null || type === 'string' || type === 'number' || type === 'boolean' || type === 'object';
}
