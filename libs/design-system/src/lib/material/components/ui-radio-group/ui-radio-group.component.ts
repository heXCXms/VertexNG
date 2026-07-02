import { Component, input, output, model, computed, effect, ChangeDetectionStrategy, linkedSignal } from '@angular/core';

import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatRadioModule } from '@angular/material/radio';

export interface RadioOption {
  label: string;
  value: any;
  disabled?: boolean;
}

export type RadioLayout = 'horizontal' | 'vertical';

@Component({
  selector: 'ui-radio-group',
  standalone: true,
  imports: [ReactiveFormsModule, MatRadioModule],
  templateUrl: './ui-radio-group.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-radio-group.component.scss'
})
export class UiRadioGroupComponent {
  protected internalControl = new FormControl<any>(null);

  control = input<FormControl | null>(null);
  options = input<RadioOption[]>([]);
  label = input<string>('');
  name = input<string>(`radio-group-${Math.random().toString(36).substring(7)}`);
  layout = input<RadioLayout>('vertical');
  disabled = input<boolean>(false);
  required = input<boolean>(false);
  hint = input<string>('');
  error = input<string>('');
  inputId = input<string>(`ui-radio-group-${Math.random().toString(36).substring(7)}`);

  valueChange = output<any>();

  valueInput = input<any>(null, {alias: 'value'});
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

  hasError = computed(() => {
    if (this.error()) return true;
    const ctrl = this.activeControl();
    return ctrl.invalid && (ctrl.dirty || ctrl.touched);
  });

  errorMessage = computed(() => {
    if (this.error()) return this.error();
    const errors = this.activeControl().errors;
    if (!errors) return '';
    if (errors['required']) return 'Please select an option';
    return 'Invalid selection';
  });
}
