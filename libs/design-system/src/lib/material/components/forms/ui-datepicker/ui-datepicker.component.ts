import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatDatepickerInputEvent, MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { Field, FormField } from '@angular/forms/signals';
import { fieldErrorMessage, shouldShowErrors } from '../shared/signal-field-control';

export type SelectionMode = 'single' | 'multiple' | 'range';
export type DateView = 'date' | 'month' | 'year';
export type IconDisplay = 'input' | 'button';
export type HourFormat = '12' | '24';

@Component({
  selector: 'ui-datepicker',
  standalone: true,
  imports: [FormField, MatDatepickerModule, MatFormFieldModule, MatInputModule, MatNativeDateModule],
  templateUrl: './ui-datepicker.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-datepicker.component.scss'
})
export class UiDatepickerComponent {
  control = input.required<Field<Date | Date[] | null>>();
  label = input<string>('');
  placeholder = input<string>('');
  disabled = input<boolean>(false);
  required = input<boolean>(false);
  floatLabel = input<boolean>(false);
  hint = input<string>('');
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
  requiredMessage = input<string>('');
  minMessage = input<string>('');
  maxMessage = input<string>('');

  onBlur = output<void>();
  onFocus = output<void>();
  dateSelect = output<Date | Date[]>();

  protected readonly field = computed(() => this.control()());
  protected readonly isRequired = computed(() => this.field().required() || this.required());
  protected readonly isDisabled = computed(() => this.field().disabled() || this.disabled());
  protected readonly showErrors = computed(() => shouldShowErrors(this.field()));
  protected readonly errorMessage = computed(() => fieldErrorMessage(this.field(), {
    requiredMessage: this.requiredMessage(),
    minMessage: this.minMessage(),
    maxMessage: this.maxMessage()
  }));

  handleBlur(): void {
    this.onBlur.emit();
  }

  onDateChange(event: MatDatepickerInputEvent<Date>): void {
    if (event.value) {
      this.dateSelect.emit(event.value);
    }
  }
}
