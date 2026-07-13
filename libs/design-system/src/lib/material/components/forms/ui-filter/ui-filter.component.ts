import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { type Field } from '@angular/forms/signals';
import { type CountryCode } from 'libphonenumber-js';
import { UiButtonComponent } from '../../actions/ui-button/ui-button.component';
import { UiAutocompleteComponent } from '../ui-autocomplete/ui-autocomplete.component';
import { UiCheckboxComponent } from '../ui-checkbox/ui-checkbox.component';
import { UiDateRangeComponent, type UiDateRangeValue } from '../ui-date-range/ui-date-range.component';
import { UiDatepickerComponent, type DatepickerValue } from '../ui-datepicker/ui-datepicker.component';
import { UiInputComponent } from '../ui-input/ui-input.component';
import { UiInputNumberComponent } from '../ui-number/ui-number.component';
import { UiPhoneInputComponent } from '../ui-phone-input/ui-phone-input.component';
import { UiRadioGroupComponent, type RadioOption } from '../ui-radio-group/ui-radio-group.component';
import { UiSelectComponent, type UiSelectOptionInput } from '../ui-select/ui-select.component';
import { UiTimePickerComponent, type TimePickerValue } from '../ui-time-picker/ui-time-picker.component';
import { type UIAutocompleteOption, type UIAutocompleteSelection } from '@vertexng/design-system-types';

export type UiFilterWidth = 'sm' | 'md' | 'lg' | 'full';
export type UiFilterLayout = 'inline' | 'grid';
export type UiFilterValues = Readonly<Record<string, unknown>>;

interface UiFilterBase<TKind extends string, TValue> {
  key: string;
  kind: TKind;
  control: Field<TValue>;
  label?: string;
  placeholder?: string;
  hint?: string;
  defaultValue?: TValue;
  width?: UiFilterWidth;
  hidden?: boolean;
  disabled?: boolean;
  required?: boolean;
  autoApply?: boolean;
  dependsOn?: Field<unknown>;
  disableWhenDependencyEmpty?: boolean;
}

export interface UiTextFilterConfig extends UiFilterBase<'text' | 'search', string> {
  showClear?: boolean;
  maxLength?: number;
}

export interface UiNumberFilterConfig extends UiFilterBase<'number', number | null> {
  min?: number;
  max?: number;
  step?: number;
  prefix?: string;
  suffix?: string;
}

export interface UiSelectFilterConfig extends UiFilterBase<'select', unknown> {
  options: readonly UiSelectOptionInput[];
  multiple?: boolean;
  searchable?: boolean;
  showClear?: boolean;
}

export interface UiAutocompleteFilterConfig extends UiFilterBase<'autocomplete', UIAutocompleteSelection> {
  options: readonly UIAutocompleteOption[];
  multiple?: boolean;
  loading?: boolean;
  minQueryLength?: number;
}

export interface UiCheckboxFilterConfig extends UiFilterBase<'checkbox', unknown> {
  trueValue?: unknown;
  falseValue?: unknown;
}

export interface UiRadioFilterConfig extends UiFilterBase<'radio', unknown> {
  options: readonly RadioOption[];
  layout?: 'horizontal' | 'vertical';
}

export interface UiDateFilterConfig extends UiFilterBase<'date', DatepickerValue> {
  minDate?: Date;
  maxDate?: Date;
  showClear?: boolean;
}

export interface UiDateRangeFilterConfig extends UiFilterBase<'date-range', UiDateRangeValue> {
  startKey: string;
  endKey: string;
  minDate?: Date | null;
  maxDate?: Date | null;
}

export interface UiTimeFilterConfig extends UiFilterBase<'time', TimePickerValue> {
  min?: string;
  max?: string;
  hourFormat?: '12' | '24';
  minuteStep?: number;
  showClear?: boolean;
}

export interface UiPhoneFilterConfig extends UiFilterBase<'phone', string> {
  defaultCountry?: CountryCode;
  preferredCountries?: readonly CountryCode[];
}

export type UiFilterConfig =
  | UiTextFilterConfig
  | UiNumberFilterConfig
  | UiSelectFilterConfig
  | UiAutocompleteFilterConfig
  | UiCheckboxFilterConfig
  | UiRadioFilterConfig
  | UiDateFilterConfig
  | UiDateRangeFilterConfig
  | UiTimeFilterConfig
  | UiPhoneFilterConfig;
type UiSingleFilterConfig = Exclude<UiFilterConfig, UiDateRangeFilterConfig>;

@Component({
  selector: 'ui-filter',
  standalone: true,
  imports: [
    UiAutocompleteComponent,
    UiButtonComponent,
    UiCheckboxComponent,
    UiDateRangeComponent,
    UiDatepickerComponent,
    UiInputComponent,
    UiInputNumberComponent,
    UiPhoneInputComponent,
    UiRadioGroupComponent,
    UiSelectComponent,
    UiTimePickerComponent
  ],
  templateUrl: './ui-filter.component.html',
  styleUrl: './ui-filter.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiFilterComponent {
  configs = input.required<readonly UiFilterConfig[]>();
  columns = input<1 | 2 | 3 | 4>(4);
  layout = input<UiFilterLayout>('inline');
  compactActions = input(true);
  showReset = input(true);
  showSubmit = input(true);
  resetLabel = input('Reset');
  submitLabel = input('Apply filters');
  resetIcon = input('rotate-ccw');
  submitIcon = input('filter');
  serialize = input<(values: UiFilterValues) => string>(values => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(values)) {
      if (value == null || value === '' || value === false) continue;
      const serialized = value instanceof Date ? value.toISOString() : Array.isArray(value) ? value.join(',') : String(value);
      params.set(key, serialized);
    }
    return params.toString();
  });

  filtersChanged = output<UiFilterValues>();
  filtersReset = output<UiFilterValues>();
  filtersSubmitted = output<UiFilterValues>();
  queryStringChange = output<string>();

  protected isDisabled(config: UiFilterConfig): boolean {
    if (config.disabled) return true;
    if (!config.disableWhenDependencyEmpty || !config.dependsOn) return false;
    return this.isEmpty(config.dependsOn().value());
  }

  protected handleChange(config: UiFilterConfig): void {
    const values = this.values();
    this.filtersChanged.emit(values);
    if (config.autoApply) this.filtersSubmitted.emit(values);
  }

  protected reset(): void {
    for (const config of this.configs()) {
      if (config.kind === 'date-range') {
        config.control().value.set(config.defaultValue ?? { begin: null, end: null });
      } else {
        config.control().value.set(config.defaultValue ?? this.emptyValue(config));
      }
    }
    const values = this.values();
    this.filtersReset.emit(values);
  }

  protected submit(): void {
    const values = this.values();
    this.filtersSubmitted.emit(values);
    this.queryStringChange.emit(this.serialize()(values));
  }

  protected handleEnter(event: Event): void {
    if (event.target instanceof HTMLTextAreaElement || event.target instanceof HTMLButtonElement) return;
    event.preventDefault();
    this.submit();
  }

  protected textControl(config: UiSingleFilterConfig): Field<string> {
    return config.control as Field<string>;
  }

  protected numberControl(config: UiSingleFilterConfig): Field<number | null> {
    return config.control as Field<number | null>;
  }

  protected unknownControl(config: UiSingleFilterConfig): Field<unknown> {
    return config.control as Field<unknown>;
  }

  protected autocompleteControl(config: UiSingleFilterConfig): Field<UIAutocompleteSelection> {
    return config.control as Field<UIAutocompleteSelection>;
  }

  protected dateControl(config: UiSingleFilterConfig): Field<DatepickerValue> {
    return config.control as Field<DatepickerValue>;
  }

  protected dateRangeControl(config: UiDateRangeFilterConfig): Field<UiDateRangeValue> {
    return config.control;
  }

  protected timeControl(config: UiSingleFilterConfig): Field<TimePickerValue> {
    return config.control as Field<TimePickerValue>;
  }

  protected widthClass(config: UiFilterConfig): string {
    return `ui-filter-field ui-filter-field--${config.width ?? 'md'}`;
  }

  protected rootClass(): string {
    return `ui-filter ui-filter--${this.layout()}${this.compactActions() ? ' ui-filter--compact-actions' : ''}`;
  }

  private values(): UiFilterValues {
    const values: Record<string, unknown> = {};
    for (const config of this.configs()) {
      if (config.kind === 'date-range') {
        const range = config.control().value();
        values[config.startKey] = range.begin;
        values[config.endKey] = range.end;
      } else {
        values[config.key] = config.control().value();
      }
    }
    return values;
  }

  private emptyValue(config: Exclude<UiFilterConfig, UiDateRangeFilterConfig>): never {
    if (config.kind === 'number' || config.kind === 'date' || config.kind === 'time' || config.kind === 'autocomplete' || config.kind === 'select') return null as never;
    if (config.kind === 'checkbox') return false as never;
    return '' as never;
  }

  private isEmpty(value: unknown): boolean {
    return value == null || value === '' || (Array.isArray(value) && value.length === 0);
  }
}
