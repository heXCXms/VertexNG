import { Component, input, output, model, computed, effect, ChangeDetectionStrategy, linkedSignal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

export type InputType = 'text' | 'email' | 'tel' | 'url';
export type FloatLabelVariant = 'in' | 'over' | 'on';
export type KeyFilterPattern = 'int' | 'pint' | 'num' | 'pnum' | 'hex' | 'email' | 'alpha' | 'alphanum';

@Component({
  selector: 'ui-input',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule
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

  handleInput(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    const filteredValue = this.filterValue(inputElement.value);
    if (filteredValue !== inputElement.value) {
      inputElement.value = filteredValue;
      this.activeControl().setValue(filteredValue);
    }
  }

  private filterValue(value: string): string {
    const filter = this.keyToFilter();
    if (!filter) {
      return value;
    }
    if (filter instanceof RegExp) {
      return Array.from(value).filter(char => filter.test(char)).join('');
    }

    const patterns: Record<KeyFilterPattern, RegExp> = {
      int: /[-0-9]/,
      pint: /[0-9]/,
      num: /[-0-9.]/,
      pnum: /[0-9.]/,
      hex: /[0-9a-fA-F]/,
      email: /[a-zA-Z0-9._%+\-@]/,
      alpha: /[a-zA-Z]/,
      alphanum: /[a-zA-Z0-9]/
    };

    return Array.from(value).filter(char => patterns[filter].test(char)).join('');
  }
}
