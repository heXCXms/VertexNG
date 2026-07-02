import { Component, input, output, model, computed, effect, ChangeDetectionStrategy, linkedSignal } from '@angular/core';

import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatCheckboxChange, MatCheckboxModule } from '@angular/material/checkbox';

@Component({
  selector: 'ui-checkbox',
  standalone: true,
  imports: [ReactiveFormsModule, MatCheckboxModule],
  templateUrl: './ui-checkbox.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-checkbox.component.scss'
})
export class UiCheckboxComponent {
  protected internalControl = new FormControl<any>(false);

  control = input<FormControl | null>(null);
  label = input<string>('');
  name = input<string>('');
  checkboxValue = input<any>(null);
  binary = input<boolean>(true);
  trueValue = input<any>(true);
  falseValue = input<any>(false);
  disabled = input<boolean>(false);
  readonly = input<boolean>(false);
  required = input<boolean>(false);
  hint = input<string>('');
  error = input<string>('');
  inputId = input<string>(`ui-checkbox-${Math.random().toString(36).substring(7)}`);
  styleClass = input<string>('');

  valueChange = output<any>();

  valueInput = input<any>(false, {alias: 'value'});
  value = linkedSignal(this.valueInput);

  constructor() {
    effect(() => {
      const val = this.value();
      if (this.internalControl.value !== val && !this.control()) {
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
        this.value.set(val);
        this.valueChange.emit(val);
      }
    });
  }

  activeControl = computed(() => this.control() ?? this.internalControl);
  isDisabled = computed(() => this.disabled() || this.activeControl().disabled);
  isChecked = computed(() => {
    const value = this.activeControl().value;
    if (!this.binary() && Array.isArray(value)) {
      return value.includes(this.checkboxValue());
    }
    return value === this.trueValue() || value === true;
  });

  hasError = computed(() => {
    if (this.error()) return true;
    const ctrl = this.activeControl();
    return ctrl.invalid && (ctrl.dirty || ctrl.touched);
  });

  errorMessage = computed(() => {
    if (this.error()) return this.error();
    const errors = this.activeControl().errors;
    if (!errors) return '';
    if (errors['required']) return 'This field is required';
    return 'Invalid value';
  });

  handleChange(event: MatCheckboxChange): void {
    if (this.readonly()) {
      event.source.checked = this.isChecked();
      return;
    }

    const nextValue = this.resolveNextValue(event.checked);
    this.activeControl().setValue(nextValue);
    this.activeControl().markAsDirty();
    this.value.set(nextValue);
    this.valueChange.emit(nextValue);
  }

  private resolveNextValue(checked: boolean): any {
    if (this.binary()) {
      return checked ? this.trueValue() : this.falseValue();
    }

    const currentValue = this.activeControl().value;
    const values = Array.isArray(currentValue) ? currentValue : [];
    if (checked) {
      return values.includes(this.checkboxValue()) ? values : [...values, this.checkboxValue()];
    }
    return values.filter(value => value !== this.checkboxValue());
  }
}
