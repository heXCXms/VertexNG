import { Component, input, output, model, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { SliderModule } from 'primeng/slider';

@Component({
  selector: 'ui-slider',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, SliderModule],
  template: `
    <div class="ui-slider-wrapper" [class.has-error]="hasError()">
      @if (label()) {
        <div class="ui-slider-header">
          <label class="ui-label">
            {{ label() }}
            @if (required()) {
              <span class="required-mark">*</span>
            }
          </label>
          @if (showValue()) {
            <span class="ui-slider-value">{{ displayValue() }}</span>
          }
        </div>
      }

      <p-slider
        [formControl]="activeControl()"
        [min]="min()"
        [max]="max()"
        [step]="step()"
        [range]="range()"
        [orientation]="orientation()"
        [styleClass]="styleClass()"
        (onChange)="onChangeEvent($event)"
        (onSlideEnd)="onSlideEndEvent($event)"
      />

      @if (hint() && !hasError()) {
        <small class="ui-hint">{{ hint() }}</small>
      }
      @if (hasError()) {
        <small class="ui-error">{{ errorMessage() }}</small>
      }
    </div>
  `,
  styles: [`
    .ui-slider-wrapper {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
      width: 100%;

      .ui-slider-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .ui-label {
        font-weight: 500;
        color: #1e293b;
        .required-mark { color: red; margin-left: 2px; }
      }

      .ui-slider-value {
        font-weight: 600;
        color: #3b82f6;
      }

      .ui-hint { color: #64748b; font-size: 0.875rem; }
      .ui-error { color: red; font-size: 0.875rem; }
    }
  `]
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

  onChangeEvent(event: any): void {
    this.change.emit(event.value);
  }

  onSlideEndEvent(event: any): void {
    this.slideEnd.emit(event.value);
  }
}
