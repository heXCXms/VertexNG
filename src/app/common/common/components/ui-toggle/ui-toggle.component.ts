import { Component, input, output, model, computed, effect, ChangeDetectionStrategy, linkedSignal } from '@angular/core';

import { FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { ToggleSwitchModule } from 'primeng/toggleswitch';

@Component({
  selector: 'ui-toggle',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, ToggleSwitchModule],
  templateUrl: './ui-toggle.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-toggle.component.scss'
})
export class UiToggleComponent {
  protected internalControl = new FormControl<boolean>(false);

  control = input<FormControl | null>(null);
  label = input<string>('');
  disabled = input<boolean>(false);
  required = input<boolean>(false);
  hint = input<string>('');
  error = input<string>('');
  inputId = input<string>(`ui-toggle-${Math.random().toString(36).substring(7)}`);

  valueChange = output<boolean>();

  valueInput = input<boolean>(false, {alias: 'value'});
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
        this.value.set(val ?? false);
        this.valueChange.emit(val ?? false);
      }
    });
  }

  activeControl = computed(() => this.control() ?? this.internalControl);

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
}
