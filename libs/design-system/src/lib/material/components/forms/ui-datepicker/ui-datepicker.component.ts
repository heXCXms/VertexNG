import { UiIconComponent } from '../../data-display/ui-icon/ui-icon.component';
import { ChangeDetectionStrategy, Component, HostListener, computed, input, output, viewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepicker, MatDatepickerInputEvent, MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { Field, FormField } from '@angular/forms/signals';
import { createUiId } from '@vertexng/design-system-types';
import { stopUiEvent } from '../shared/dom-event';
import { fieldErrorMessage, shouldShowErrors } from '../shared/signal-field-control';

export type DateView = 'date' | 'month' | 'year';
export type DatepickerValue = Date | null;

@Component({
  selector: 'ui-datepicker',
  standalone: true,
  imports: [UiIconComponent, FormField, MatButtonModule, MatDatepickerModule, MatFormFieldModule, MatInputModule, MatNativeDateModule],
  templateUrl: './ui-datepicker.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-datepicker.component.scss'
})
export class UiDatepickerComponent {
  private readonly fallbackInputId = createUiId('ui-datepicker');
  protected readonly picker = viewChild<MatDatepicker<Date>>('picker');

  control = input.required<Field<DatepickerValue>>();
  label = input<string>('');
  placeholder = input<string>('');
  disabled = input<boolean>(false);
  required = input<boolean>(false);
  floatLabel = input<boolean>(false);
  hint = input<string>('');
  inputId = input<string>('');
  styleClass = input<string>('');
  showIcon = input<boolean>(true);
  showClear = input<boolean>(false);
  showButtonBar = input<boolean>(false);
  showTodayButton = input<boolean>(false);
  minDate = input<Date | undefined>(undefined);
  maxDate = input<Date | undefined>(undefined);
  inline = input<boolean>(false);
  touchUI = input<boolean>(false);
  view = input<DateView>('date');
  showOnFocus = input<boolean>(true);
  readonly = input<boolean>(false);
  readonlyInput = input<boolean>(false);
  requiredMessage = input<string>('');
  minMessage = input<string>('');
  maxMessage = input<string>('');

  onBlur = output<void>();
  onFocus = output<void>();
  dateSelect = output<DatepickerValue>();
  valueChange = output<DatepickerValue>();
  clear = output<void>();

  protected readonly field = computed(() => this.control()());
  protected readonly resolvedInputId = computed(() => this.inputId() || this.fallbackInputId);
  protected readonly hasSelection = computed(() => this.field().value() != null);
  protected readonly isRequired = computed(() => this.field().required() || this.required());
  protected readonly isDisabled = computed(() => this.field().disabled() || this.disabled());
  protected readonly isReadonly = computed(() => this.field().readonly() || this.readonly() || this.readonlyInput());
  protected readonly wrapperClasses = computed(() => [
    'ui-datepicker-wrapper',
    this.isDisabled() ? 'is-disabled' : '',
    this.isReadonly() ? 'is-readonly' : ''
  ].filter(Boolean).join(' '));
  protected readonly fieldClasses = computed(() => ['ui-datepicker-field', this.styleClass()].filter(Boolean).join(' '));
  protected readonly calendarStartView = computed<'month' | 'year' | 'multi-year'>(() => {
    const view = this.view();
    return view === 'year' ? 'multi-year' : view === 'month' ? 'year' : 'month';
  });
  protected readonly showErrors = computed(() => shouldShowErrors(this.field()));
  protected readonly hintId = computed(() => this.hint() ? `${this.resolvedInputId()}-hint` : null);
  protected readonly errorId = computed(() => this.showErrors() ? `${this.resolvedInputId()}-error` : null);
  protected readonly errorMessage = computed(() => fieldErrorMessage(this.field(), {
    requiredMessage: this.requiredMessage(),
    minMessage: this.minMessage(),
    maxMessage: this.maxMessage()
  }));
  protected readonly dateFilter = (date: Date | null): boolean => {
    if (!date) {
      return true;
    }

    const time = this.startOfDay(date).getTime();
    const minDate = this.minDate();
    const maxDate = this.maxDate();
    const afterMin = !minDate || time >= this.startOfDay(minDate).getTime();
    const beforeMax = !maxDate || time <= this.startOfDay(maxDate).getTime();

    return afterMin && beforeMax;
  };

  @HostListener('document:keydown.escape')
  closeOpenPicker(): void {
    this.picker()?.close();
  }

  handleBlur(): void {
    this.field().markAsTouched();
    this.onBlur.emit();
  }

  handleFocus(picker: MatDatepicker<Date>): void {
    this.onFocus.emit();
    if (this.showOnFocus() && !this.isDisabled() && !this.isReadonly()) {
      picker.open();
    }
  }

  openPicker(event: MouseEvent, picker: MatDatepicker<Date>): void {
    stopUiEvent(event);
    if (!this.isDisabled() && !this.isReadonly()) {
      picker.open();
    }
  }

  handleBeforeInput(event: Event): void {
    if (this.isReadonly()) {
      event.preventDefault();
    }
  }

  onInlineDateChange(value: Date | null): void {
    if (!this.isDisabled() && !this.isReadonly()) {
      this.commitValue(value);
    }
  }

  onCalendarYearSelected(value: Date, picker?: MatDatepicker<Date>): void {
    if (this.view() !== 'year') {
      return;
    }
    this.commitValue(new Date(value.getFullYear(), 0, 1));
    picker?.close();
  }

  onCalendarMonthSelected(value: Date, picker?: MatDatepicker<Date>): void {
    if (this.view() !== 'month') {
      return;
    }
    this.commitValue(new Date(value.getFullYear(), value.getMonth(), 1));
    picker?.close();
  }

  onDateChange(event: MatDatepickerInputEvent<Date>): void {
    if (this.isDisabled() || this.isReadonly()) {
      return;
    }

    this.field().markAsDirty();
    this.dateSelect.emit(event.value);
    this.valueChange.emit(event.value);
  }

  setToday(event: MouseEvent): void {
    stopUiEvent(event);
    if (this.isDisabled() || this.isReadonly()) {
      return;
    }

    const today = this.startOfDay(new Date());
    if (!this.isValueWithinBounds(today)) {
      return;
    }

    this.commitValue(today);
  }

  clearSelection(event: MouseEvent): void {
    stopUiEvent(event);
    if (this.isDisabled() || this.isReadonly()) {
      return;
    }

    this.commitValue(null);
    this.clear.emit();
  }

  private commitValue(value: DatepickerValue): void {
    this.field().value.set(value);
    this.field().markAsDirty();
    this.dateSelect.emit(value);
    this.valueChange.emit(value);
  }

  private startOfDay(date: Date): Date {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate());
  }

  private isValueWithinBounds(value: DatepickerValue): boolean {
    if (!value) {
      return true;
    }

    return this.dateFilter(value);
  }
}
