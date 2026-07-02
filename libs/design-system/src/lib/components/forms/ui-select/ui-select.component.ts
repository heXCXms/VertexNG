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
  selector: 'ui-select',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ui-select.component.html',
  styleUrl: './ui-select.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiSelectComponent implements FormValueControl<string> {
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
  readonly placeholder = input('Select an option');
  readonly required = input(false);
  readonly options = input<readonly UiFormOption[]>([]);
  readonly apiFn = input<UiOptionApiFn | null>(null);

  readonly touch = output<void>();
  readonly optionTemplate = contentChild<UiOptionTemplate>('optionTemplate');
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
  readonly availableOptions = computed(() => this.apiFn() ? this.remoteOptions() : this.options());
  readonly selectedOption = computed(() => this.availableOptions().find(option => this.optionValue(option) === this.controlValue()) ?? null);
  readonly displayLabel = computed(() => this.selectedOption()?.label ?? this.placeholder());

  optionValue(option: UiFormOption): string {
    return String(option.value);
  }

  async toggle(): Promise<void> {
    if (this.controlDisabled()) {
      return;
    }

    this.control()?.markAsTouched();
    this.touch.emit();
    this.open.update(open => !open);

    if (this.open()) {
      await this.loadOptions('');
    }
  }

  selectOption(option: UiFormOption): void {
    if (option.disabled || this.controlDisabled()) {
      return;
    }

    const nextValue = String(option.value);
    const state = this.control();

    state?.value.set(nextValue);
    state?.markAsDirty();
    this.value.set(nextValue);
    this.open.set(false);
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
