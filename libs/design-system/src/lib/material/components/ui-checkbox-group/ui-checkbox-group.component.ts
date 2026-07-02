import { Component, input, output, model, computed, effect, ChangeDetectionStrategy, linkedSignal } from '@angular/core';

import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatCheckboxChange, MatCheckboxModule } from '@angular/material/checkbox';

export interface CheckboxOption {
  label: string;
  value: any;
  disabled?: boolean;
}

export type CheckboxLayout = 'horizontal' | 'vertical';

@Component({
  selector: 'ui-checkbox-group',
  standalone: true,
  imports: [ReactiveFormsModule, MatCheckboxModule],
  templateUrl: './ui-checkbox-group.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-checkbox-group.component.scss'
})
export class UiCheckboxGroupComponent {
  protected internalControl = new FormControl<any[]>([]);

  control = input<FormControl | null>(null);
  options = input<CheckboxOption[]>([]);
  label = input<string>('');
  name = input<string>('');
  layout = input<CheckboxLayout>('vertical');
  disabled = input<boolean>(false);
  required = input<boolean>(false);
  hint = input<string>('');
  error = input<string>('');
  inputId = input<string>(`ui-checkbox-group-${Math.random().toString(36).substring(7)}`);

  valueChange = output<any[]>();

  valueInput = input<any[]>([], {alias: 'value'});
  value = linkedSignal(this.valueInput);

  constructor() {
    effect(() => {
      const val = this.value();
      if (JSON.stringify(this.internalControl.value) !== JSON.stringify(val) && !this.control()) {
        this.internalControl.setValue(val, { emitEvent: false });
      }
    });

    effect(() => {
      const isDisabled = this.disabled();
      if (!this.control()) {
        isDisabled ? this.internalControl.disable({ emitEvent: false }) : this.internalControl.enable({ emitEvent: false });
      }
    });

    this.internalControl.valueChanges.subscribe(val => {
      if (!this.control()) {
        this.value.set(val ?? []);
        this.valueChange.emit(val ?? []);
      }
    });
  }

  activeControl = computed(() => this.control() ?? this.internalControl);
  selectedValues = computed<any[]>(() => {
    const value = this.activeControl().value;
    return Array.isArray(value) ? value : [];
  });
  isDisabled = computed(() => this.disabled() || this.activeControl().disabled);

  hasError = computed(() => {
    if (this.error()) return true;
    const ctrl = this.activeControl();
    return ctrl.invalid && (ctrl.dirty || ctrl.touched);
  });

  errorMessage = computed(() => {
    if (this.error()) return this.error();
    const errors = this.activeControl().errors;
    if (!errors) return '';
    if (errors['required']) return 'Please select at least one option';
    return 'Invalid selection';
  });

  isChecked(option: CheckboxOption): boolean {
    return this.selectedValues().includes(option.value);
  }

  handleOptionChange(option: CheckboxOption, event: MatCheckboxChange): void {
    const values = this.selectedValues();
    const nextValue = event.checked
      ? values.includes(option.value) ? values : [...values, option.value]
      : values.filter(value => value !== option.value);

    this.activeControl().setValue(nextValue);
    this.activeControl().markAsDirty();
    this.value.set(nextValue);
    this.valueChange.emit(nextValue);
  }
}
