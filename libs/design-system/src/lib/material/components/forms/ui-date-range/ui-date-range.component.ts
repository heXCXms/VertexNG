import { ChangeDetectionStrategy, Component, HostListener, computed, input, output, viewChild } from '@angular/core';
import { MatDatepickerInputEvent, MatDatepickerModule, MatDateRangePicker } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatNativeDateModule } from '@angular/material/core';
import { Field } from '@angular/forms/signals';
import { UiIconComponent } from '../../data-display/ui-icon/ui-icon.component';
import { createUiId } from '@vertexng/design-system-types';
import { stopUiEvent } from '../shared/dom-event';
import { fieldErrorMessage, shouldShowErrors } from '../shared/signal-field-control';

export interface UiDateRangeValue {
  begin: Date | null;
  end: Date | null;
}

@Component({
  selector: 'ui-date-range',
  standalone: true,
  imports: [MatDatepickerModule, MatFormFieldModule, MatInputModule, MatNativeDateModule, UiIconComponent],
  templateUrl: './ui-date-range.component.html',
  styleUrl: './ui-date-range.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiDateRangeComponent {
  private readonly fallbackInputId = createUiId('ui-datepicker');
  protected readonly picker = viewChild<MatDateRangePicker<Date>>('picker');

  control = input.required<Field<UiDateRangeValue>>();
  label = input<string>('');
  startLabel = input<string>('Start date');
  endLabel = input<string>('End date');
  minDate = input<Date | null>(null);
  maxDate = input<Date | null>(null);
  disabled = input(false);
  readonly = input(false);
  required = input(false);
  normalizeOrder = input(true);
  hint = input('');
  inputId = input('');
  requiredMessage = input('');
  rangeMessage = input('Start date must not be after end date.');
  showIcon = input(true);
  touchUI = input(false);

  valueChange = output<UiDateRangeValue>();
  startChange = output<Date | null>();
  endChange = output<Date | null>();
  onBlur = output<void>();

  protected readonly field = computed(() => this.control()());
  protected readonly resolvedInputId = computed(() => this.inputId() || this.fallbackInputId);
  protected readonly isDisabled = computed(() => this.disabled() || this.field().disabled());
  protected readonly isReadonly = computed(() => this.readonly() || this.field().readonly());
  protected readonly isRequired = computed(() => this.required() || this.field().required());
  protected readonly missingRequiredValue = computed(() => {
    const value = this.field().value();
    return this.isRequired() && (!value.begin || !value.end);
  });
  protected readonly invalidRange = computed(() => {
    const { begin: start, end } = this.field().value();
    return Boolean(start && end && start.getTime() > end.getTime());
  });
  protected readonly showErrors = computed(() => shouldShowErrors(this.field()) || (this.field().touched() && this.missingRequiredValue()) || this.invalidRange());
  protected readonly errorMessage = computed(() => this.invalidRange()
    ? this.rangeMessage()
    : this.missingRequiredValue()
      ? this.requiredMessage() || 'Select a start and end date.'
      : fieldErrorMessage(this.field(), { requiredMessage: this.requiredMessage() }));

  @HostListener('document:keydown.escape')
  closeOpenPicker(): void {
    this.picker()?.close();
  }

  protected handleStartChange(event: MatDatepickerInputEvent<Date>): void {
    this.commit('start', event.value);
  }

  protected handleEndChange(event: MatDatepickerInputEvent<Date>): void {
    this.commit('end', event.value);
  }

  protected blur(): void {
    this.field().markAsTouched();
    this.onBlur.emit();
  }

  protected openPicker(event: MouseEvent, picker: MatDateRangePicker<Date>): void {
    stopUiEvent(event);
    if (!this.isDisabled() && !this.isReadonly()) {
      picker.open();
    }
  }

  protected preventReadonlyInput(event: Event): void {
    if (this.isReadonly()) {
      event.preventDefault();
    }
  }

  private commit(target: 'start' | 'end', value: Date | null): void {
    if (this.isDisabled() || this.isReadonly()) {
      return;
    }

    const current = this.field().value();
    let begin = target === 'start' ? value : current.begin;
    let end = target === 'end' ? value : current.end;
    if (this.normalizeOrder() && begin && end && begin > end) {
      [begin, end] = [end, begin];
    }

    this.field().value.set({ begin, end });
    this.field().markAsDirty();
    (target === 'start' ? this.startChange : this.endChange).emit(value);
    this.valueChange.emit({ begin, end });
  }
}
