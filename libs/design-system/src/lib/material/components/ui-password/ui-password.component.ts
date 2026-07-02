import { Component, input, output, model, computed, effect, ChangeDetectionStrategy, linkedSignal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

export type FloatLabelVariant = 'in' | 'over' | 'on';

@Component({
  selector: 'ui-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatButtonModule, MatFormFieldModule, MatInputModule],
  templateUrl: './ui-password.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-password.component.scss'
})
export class UiPasswordComponent {
  protected internalControl = new FormControl('');
  protected showPassword = model(false);

  control = input<FormControl | null>(null);
  label = input<string>('');
  placeholder = input<string>('');
  disabled = input<boolean>(false);
  required = input<boolean>(false);
  floatLabel = input<boolean>(false);
  floatLabelVariant = input<FloatLabelVariant>('in');
  hint = input<string>('');
  error = input<string>('');
  inputId = input<string>(`ui-password-${Math.random().toString(36).substring(7)}`);
  styleClass = input<string>('');

  toggleMask = input<boolean>(true);
  feedback = input<boolean>(true);
  promptLabel = input<string>('Enter a password');
  weakLabel = input<string>('Weak');
  mediumLabel = input<string>('Medium');
  strongLabel = input<string>('Strong');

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
    if (errors['pattern']) return 'Password does not meet requirements';
    return 'Invalid password';
  });

  handleBlur(): void {
    this.activeControl().markAsTouched();
    this.onBlur.emit();
  }

  passwordStrength = computed(() => {
    const value = String(this.activeControl().value ?? '');
    let score = 0;
    if (value.length >= 8) score++;
    if (/[A-Z]/.test(value)) score++;
    if (/[0-9]/.test(value)) score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;
    if (!value) return this.promptLabel();
    if (score <= 1) return this.weakLabel();
    if (score <= 3) return this.mediumLabel();
    return this.strongLabel();
  });
}
