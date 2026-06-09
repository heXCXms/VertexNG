import { Component, input, output, model, computed, effect, ChangeDetectionStrategy, linkedSignal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { FloatLabelModule } from 'primeng/floatlabel';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import {KeyFilter, type KeyFilterPattern} from 'primeng/keyfilter';

export type InputType = 'text' | 'email' | 'tel' | 'url';
export type FloatLabelVariant = 'in' | 'over' | 'on';

@Component({
  selector: 'ui-input',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    InputTextModule,
    FloatLabelModule,
    IconFieldModule,
    InputIconModule,
    KeyFilter
  ],
  templateUrl: './ui-input.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-input.component.scss'
})
export class UiInputComponent {
  protected internalControl = new FormControl('');

  control = input<FormControl | null>(null);
  type = input<InputType>('text');
  label = input<string>('');
  placeholder = input<string>('');
  disabled = input<boolean>(false);
  readonly = input<boolean>(false);
  required = input<boolean>(false);
  floatLabel = input<boolean>(false);
  floatLabelVariant = input<FloatLabelVariant>('in');
  hint = input<string>('');
  error = input<string>('');
  inputId = input<string>(`ui-input-${Math.random().toString(36).substring(7)}`);
  maxLength = input<number | null>(null);
  leftIcon = input<string>('');
  rightIcon = input<string>('');
  keyToFilter = input<RegExp | KeyFilterPattern | null | undefined>(undefined);

  onBlur = output<void>();
  onFocus = output<void>();
  valueChange = output<string>();

  valueInput = input<string>('', {alias: 'value'});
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
        this.value.set(val ?? '');
        this.valueChange.emit(val ?? '');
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
    if (errors['minlength']) return `Minimum ${errors['minlength'].requiredLength} characters`;
    if (errors['maxlength']) return `Maximum ${errors['maxlength'].requiredLength} characters`;
    if (errors['email']) return 'Invalid email format';
    if (errors['pattern']) return 'Invalid format';
    return 'Invalid value';
  });

  handleBlur(): void {
    this.activeControl().markAsTouched();
    this.onBlur.emit();
  }
}
