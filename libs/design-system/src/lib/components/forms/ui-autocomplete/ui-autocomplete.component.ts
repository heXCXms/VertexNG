import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, contentChild, input, model, output, signal } from '@angular/core';
import type { Field, FormValueControl } from '@angular/forms/signals';
import {
  firstErrorMessage,
  type UiFormOption,
  type UiOptionApiFn,
  type UiOptionTemplate,
  type UiValidationErrors
} from '../form-control.types';

@Component({
  selector: 'ui-autocomplete',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ui-autocomplete.component.html',
  styleUrl: './ui-autocomplete.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiAutocompleteComponent implements FormValueControl<string> {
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
  readonly placeholder = input('Search...');
  readonly required = input(false);
  readonly options = input<readonly UiFormOption[]>([]);
  readonly apiFn = input<UiOptionApiFn | null>(null);
  readonly minLength = input(0);

  readonly selected = output<UiFormOption>();
  readonly touch = output<void>();
  readonly optionTemplate = contentChild<UiOptionTemplate>('optionTemplate');
  readonly query = signal('');
  readonly open = signal(false);
  readonly loading = signal(false);
  readonly remoteOptions = signal<readonly UiFormOption[]>([]);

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
  readonly filteredOptions = computed(() => {
    const query = this.query().toLowerCase().trim();
    const source = this.apiFn() ? this.remoteOptions() : this.options();

    return query
      ? source.filter(option => option.label.toLowerCase().includes(query))
      : source;
  });

  async onInput(query: string): Promise<void> {
    const state = this.control();

    this.query.set(query);
    state?.value.set(query);
    state?.markAsDirty();
    this.value.set(query);
    this.open.set(query.length >= this.minLength());

    if (this.apiFn() && this.open()) {
      await this.loadOptions(query);
    }
  }

  selectOption(option: UiFormOption): void {
    if (option.disabled || this.controlDisabled()) {
      return;
    }

    const nextValue = String(option.value);
    const state = this.control();

    this.query.set(option.label);
    state?.value.set(nextValue);
    state?.markAsDirty();
    this.value.set(nextValue);
    this.selected.emit(option);
    this.open.set(false);
  }

  onBlur(event: FocusEvent): void {
    this.control()?.markAsTouched();
    this.touch.emit();
    setTimeout(() => this.open.set(false));
  }

  async loadOptions(query: string): Promise<void> {
    const apiFn = this.apiFn();

    if (!apiFn) {
      return;
    }

    this.loading.set(true);

    try {
      this.remoteOptions.set(await apiFn(query));
    } finally {
      this.loading.set(false);
    }
  }
}
