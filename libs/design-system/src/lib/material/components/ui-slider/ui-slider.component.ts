import { Component, input, output, model, computed, effect, ChangeDetectionStrategy } from '@angular/core';

import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatSliderModule } from '@angular/material/slider';

@Component({
  selector: 'ui-slider',
  standalone: true,
  imports: [ReactiveFormsModule, MatSliderModule],
  templateUrl: './ui-slider.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-slider.component.scss'
})
export class UiSliderComponent {
  protected internalControl = new FormControl<number | number[]>(0);

  control = input<FormControl | null>(null);
  label = input<string>('');
  min = input<number>(0);
  max = input<number>(100);
  step = input<number>(1);
  range = input<boolean>(false);
  orientation = input<'horizontal' | 'vertical'>('horizontal');
  showValue = input<boolean>(true);
  disabled = input<boolean>(false);
  required = input<boolean>(false);
  hint = input<string>('');
  error = input<string>('');
  styleClass = input<string>('');

  change = output<number | number[]>();
  slideEnd = output<number | number[]>();

  value = model<number | number[]>(0);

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
        this.value.set(val ?? 0);
      }
    });
  }

  activeControl = computed(() => this.control() ?? this.internalControl);

  sliderValue = computed(() => {
    const val = this.activeControl().value;
    return Array.isArray(val) ? (val[0] ?? this.min()) : (val ?? this.min());
  });

  displayValue = computed(() => {
    const val = this.activeControl().value;
    if (Array.isArray(val)) {
      return `${val[0]} - ${val[1]}`;
    }
    return val?.toString() ?? '0';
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

  onChangeEvent(value: number): void {
    this.activeControl().setValue(value);
    this.value.set(value);
    this.change.emit(value);
  }

  onSlideEndEvent(value: number): void {
    this.slideEnd.emit(value);
  }
}
