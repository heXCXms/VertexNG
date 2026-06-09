import { Component, input, output, model, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { DatePickerModule } from 'primeng/datepicker';
import { FloatLabelModule } from 'primeng/floatlabel';

export type FloatLabelVariant = 'in' | 'over' | 'on';
export type SelectionMode = 'single' | 'multiple' | 'range';
export type DateView = 'date' | 'month' | 'year';
export type IconDisplay = 'input' | 'button';
export type HourFormat = '12' | '24';

@Component({
  selector: 'ui-datepicker',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, DatePickerModule, FloatLabelModule],
  template: `
    <div class="ui-datepicker-wrapper" [class.has-error]="hasError()">
      @if (floatLabel()) {
        <p-floatlabel [variant]="floatLabelVariant()">
          <ng-container *ngTemplateOutlet="calendarInput" />
          <label [for]="inputId()">{{ label() }}</label>
        </p-floatlabel>
      } @else {
        @if (label()) {
          <label [for]="inputId()" class="ui-label">
            {{ label() }}
            @if (required()) {
              <span class="required-mark">*</span>
            }
          </label>
        }
        <ng-container *ngTemplateOutlet="calendarInput" />
      }

      <ng-template #calendarInput>
        <p-datepicker
          [formControl]="activeControl()"
          [inputId]="inputId()"
          [placeholder]="placeholder()"
          [showIcon]="showIcon()"
          [iconDisplay]="iconDisplay()"
          [showButtonBar]="effectiveShowButtonBar()"
          [showTime]="showTime()"
          [timeOnly]="timeOnly()"
          [hourFormat]="hourFormat()"
          [dateFormat]="dateFormat()"
          [minDate]="minDate()"
          [maxDate]="maxDate()"
          [selectionMode]="selectionMode()"
          [showWeek]="showWeek()"
          [inline]="inline()"
          [touchUI]="touchUI()"
          [numberOfMonths]="numberOfMonths()"
          [view]="view()"
          [styleClass]="styleClass()"
          [showOnFocus]="showOnFocus()"
          [readonlyInput]="readonlyInput()"
          appendTo="body"
          [baseZIndex]="10000"
          [autoZIndex]="true"
          (onSelect)="onDateSelect($event)"
          (onBlur)="handleBlur()"
          (onFocus)="onFocus.emit()"
        />
      </ng-template>

      @if (hint() && !hasError()) {
        <small class="ui-hint">{{ hint() }}</small>
      }
      @if (hasError()) {
        <small class="ui-error">{{ errorMessage() }}</small>
      }
    </div>
  `,
  styles: [`
    .ui-datepicker-wrapper {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      width: 100%;

      .ui-label {
        font-weight: 500;
        color: #1e293b;
        .required-mark { color: red; margin-left: 2px; }
      }

      .ui-hint { color: #64748b; font-size: 0.875rem; }
      .ui-error { color: red; font-size: 0.875rem; }

      &.has-error {
        ::ng-deep .p-datepicker .p-inputtext { border-color: red !important; }
      }

      p-datepicker { width: 100%; }
    }
  `]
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

  // PrimeNG bug workarounds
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

  onDateSelect(event: Date): void {
    this.dateSelect.emit(this.activeControl().value!);
  }
}
