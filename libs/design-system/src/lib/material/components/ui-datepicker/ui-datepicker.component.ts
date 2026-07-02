import { Component, input, output, model, computed, effect, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';

export type FloatLabelVariant = 'in' | 'over' | 'on';
export type SelectionMode = 'single' | 'multiple' | 'range';
export type DateView = 'date' | 'month' | 'year';
export type IconDisplay = 'input' | 'button';
export type HourFormat = '12' | '24';

@Component({
  selector: 'ui-datepicker',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatDatepickerModule, MatFormFieldModule, MatInputModule, MatNativeDateModule],
  templateUrl: './ui-datepicker.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-datepicker.component.scss'
})
export class UiDatepickerComponent {
  protected internalControl = new FormControl<Date | Date[] | null>(null);

  control = input<FormControl | null>(null);
  label = input<string>('');
  placeholder = input<string>('');
  disabled = input<boolean>(false);
  required = input<boolean>(false);
  floatLabel = input<boolean>(false);
  floatLabelVariant = input<FloatLabelVariant>('in');
  hint = input<string>('');
  error = input<string>('');
  inputId = input<string>(`ui-datepicker-${Math.random().toString(36).substring(7)}`);
  styleClass = input<string>('');

  showIcon = input<boolean>(true);
  iconDisplay = input<IconDisplay>('input');
  showButtonBar = input<boolean>(false);
  showTime = input<boolean>(false);
  timeOnly = input<boolean>(false);
  hourFormat = input<HourFormat>('12');
  dateFormat = input<string>('mm/dd/yy');
  minDate = input<Date | undefined>(undefined);
  maxDate = input<Date | undefined>(undefined);
  selectionMode = input<SelectionMode>('single');
  showWeek = input<boolean>(false);
  inline = input<boolean>(false);
  touchUI = input<boolean>(false);
  numberOfMonths = input<number>(1);
  view = input<DateView>('date');
  showOnFocus = input<boolean>(true);
  readonlyInput = input<boolean>(false);

  onBlur = output<void>();
  onFocus = output<void>();
  dateSelect = output<Date | Date[]>();

  value = model<Date | Date[] | null>(null);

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
        if (val) this.dateSelect.emit(val);
      }
    });
  }

  activeControl = computed(() => this.control() ?? this.internalControl);

  // Material datepicker does not support button bars for month/year views.
  effectiveShowButtonBar = computed(() => {
    if (this.view() === 'month' || this.view() === 'year') return false;
    return this.showButtonBar();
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
    return 'Invalid date';
  });

  handleBlur(): void {
    this.activeControl().markAsTouched();
    this.onBlur.emit();
  }

  onDateSelect(event: Date | null): void {
    const value = this.activeControl().value;
    if (event && value) {
      this.dateSelect.emit(value);
    }
  }
}
