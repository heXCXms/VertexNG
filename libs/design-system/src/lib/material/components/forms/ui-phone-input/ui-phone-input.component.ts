import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, effect, input, output, signal } from '@angular/core';
import { type Field } from '@angular/forms/signals';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatMenuModule } from '@angular/material/menu';
import {
  AsYouType,
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
  validatePhoneNumberLength,
  type CountryCode
} from 'libphonenumber-js';
import { createUiId } from '@vertexng/design-system-types';
import { UiIconComponent } from '../../data-display/ui-icon/ui-icon.component';
import { uiInputValue } from '../../shared/dom-event-value';
import { shouldShowErrors } from '../shared/signal-field-control';

export interface UiPhoneCountry {
  code: CountryCode;
  dialCode: string;
  flag: string;
  name: string;
}

export interface UiPhoneValue {
  country: CountryCode;
  dialCode: string;
  e164Number: string;
  internationalNumber: string;
  nationalNumber: string;
  isValid: boolean;
}

export function phoneNumberValidationError(value: string, defaultCountry?: CountryCode): { kind: string; message: string } | undefined {
  if (!value) {
    return undefined;
  }

  const phone = parsePhoneNumberFromString(value, defaultCountry);
  if (phone?.isValid()) {
    return undefined;
  }

  const length = validatePhoneNumberLength(value, defaultCountry);
  const messages: Partial<Record<NonNullable<typeof length>, string>> = {
    INVALID_COUNTRY: 'Choose a valid country calling code.',
    NOT_A_NUMBER: 'Enter a phone number.',
    TOO_SHORT: 'Phone number is too short.',
    TOO_LONG: 'Phone number is too long.',
    INVALID_LENGTH: 'Phone number has an invalid length.'
  };
  return { kind: 'phone', message: length ? messages[length] ?? 'Enter a valid phone number.' : 'Enter a valid phone number.' };
}

@Component({
  selector: 'ui-phone-input',
  standalone: true,
  imports: [MatButtonModule, MatFormFieldModule, MatInputModule, MatMenuModule, UiIconComponent],
  templateUrl: './ui-phone-input.component.html',
  styleUrl: './ui-phone-input.component.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiPhoneInputComponent {
  private readonly fallbackId = createUiId('ui-phone');
  private readonly displayNames = new Intl.DisplayNames(['en'], { type: 'region' });
  private readonly displayValue = signal('');
  protected readonly countryQuery = signal('');

  control = input.required<Field<string>>();
  label = input<string>('Mobile number');
  hint = input<string>('');
  placeholder = input<string>('');
  defaultCountry = input<CountryCode>('US');
  preferredCountries = input<readonly CountryCode[]>(['US', 'GB', 'IN']);
  onlyCountries = input<readonly CountryCode[]>([]);
  disabled = input<boolean>(false);
  readonly = input<boolean>(false);
  required = input<boolean>(false);
  searchPlaceholder = input<string>('Search countries');
  invalidMessage = input<string>('Enter a valid phone number.');
  inputId = input<string>('');
  autocomplete = input<string>('tel');

  countryChange = output<UiPhoneCountry>();
  valueChange = output<UiPhoneValue | null>();
  onBlur = output<void>();
  onFocus = output<void>();

  protected readonly field = computed(() => this.control()());
  protected readonly resolvedId = computed(() => this.inputId() || this.fallbackId);
  protected readonly isDisabled = computed(() => this.disabled() || this.field().disabled());
  protected readonly isReadonly = computed(() => this.readonly() || this.field().readonly());
  protected readonly isRequired = computed(() => this.required() || this.field().required());
  protected readonly selectedCountryCode = signal<CountryCode>('US');
  protected readonly countries = computed(() => this.buildCountries());
  protected readonly selectedCountry = computed(() => this.countryFor(this.selectedCountryCode()) ?? this.countries()[0]);
  protected readonly filteredCountries = computed(() => {
    const query = this.countryQuery().trim().toLowerCase();
    if (!query) {
      return this.countries();
    }
    return this.countries().filter(country =>
      country.name.toLowerCase().includes(query) ||
      country.code.toLowerCase().includes(query) ||
      country.dialCode.includes(query.replace('+', ''))
    );
  });
  protected readonly visibleValue = computed(() => this.displayValue());
  protected readonly internalError = computed(() => phoneNumberValidationError(this.field().value(), this.selectedCountryCode()));
  protected readonly showError = computed(() => shouldShowErrors(this.field()) || (!!this.field().value() && !!this.internalError() && this.field().touched()));
  protected readonly errorMessage = computed(() => this.internalError()?.message || this.invalidMessage());

  private readonly synchronizeValue = effect(() => {
    const value = this.field().value();
    if (!value) {
      const configuredCountry = this.countryFor(this.defaultCountry())?.code ?? this.countries()[0]?.code ?? 'US';
      if (configuredCountry !== this.selectedCountryCode()) {
        this.selectedCountryCode.set(configuredCountry);
      }
      this.displayValue.set('');
      return;
    }

    const parsed = parsePhoneNumberFromString(value, this.selectedCountryCode());
    if (parsed?.country && this.countryFor(parsed.country)) {
      this.selectedCountryCode.set(parsed.country);
    }
    this.displayValue.set(parsed ? parsed.formatNational() : value);
  });

  protected selectCountry(country: UiPhoneCountry): void {
    if (this.isDisabled() || this.isReadonly()) {
      return;
    }
    this.selectedCountryCode.set(country.code);
    this.countryQuery.set('');
    this.countryChange.emit(country);
    this.commit(this.displayValue());
  }

  protected updateSearch(event: Event): void {
    this.countryQuery.set(uiInputValue(event));
  }

  protected handleInput(event: Event): void {
    const raw = uiInputValue(event);
    const formatter = new AsYouType(this.selectedCountryCode());
    const formatted = formatter.input(raw);
    this.displayValue.set(formatted);
    this.commit(formatted);
  }

  protected handleBlur(): void {
    this.field().markAsTouched();
    this.onBlur.emit();
  }

  protected clearSearch(): void {
    this.countryQuery.set('');
  }

  private commit(value: string): void {
    const phone = parsePhoneNumberFromString(value, this.selectedCountryCode());
    const e164 = phone?.number ?? value;
    this.field().value.set(e164);
    this.field().markAsDirty();
    this.valueChange.emit(phone ? {
      country: phone.country ?? this.selectedCountryCode(),
      dialCode: `+${getCountryCallingCode(phone.country ?? this.selectedCountryCode())}`,
      e164Number: phone.number,
      internationalNumber: phone.formatInternational(),
      nationalNumber: phone.formatNational(),
      isValid: phone.isValid()
    } : null);
  }

  private buildCountries(): UiPhoneCountry[] {
    const allowed = this.onlyCountries().length ? this.onlyCountries() : getCountries();
    const preferred = new Map(this.preferredCountries().map((code, index) => [code, index]));
    return [...new Set(allowed)]
      .map(code => this.toCountry(code))
      .sort((left, right) => {
        const leftRank = preferred.get(left.code) ?? Number.MAX_SAFE_INTEGER;
        const rightRank = preferred.get(right.code) ?? Number.MAX_SAFE_INTEGER;
        return leftRank - rightRank || left.name.localeCompare(right.name);
      });
  }

  private countryFor(code: CountryCode): UiPhoneCountry | undefined {
    return this.countries().find(country => country.code === code);
  }

  private toCountry(code: CountryCode): UiPhoneCountry {
    return {
      code,
      dialCode: `+${getCountryCallingCode(code)}`,
      flag: String.fromCodePoint(...code.split('').map(char => 127397 + char.charCodeAt(0))),
      name: this.displayNames.of(code) ?? code
    };
  }
}
