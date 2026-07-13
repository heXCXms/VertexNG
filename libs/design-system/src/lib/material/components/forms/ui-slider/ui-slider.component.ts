import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Field } from '@angular/forms/signals';
import { createUiId } from '@vertexng/design-system-types';
import { uiInputElement } from '../../shared/dom-event-value';
import { fieldErrorMessage, shouldShowErrors } from '../shared/signal-field-control';

export interface SliderRangeValue {
  start: number;
  end: number;
}

export interface SliderMark {
  value: number;
  label: string;
  description?: string;
  color?: string;
}

export type SliderThumb = 'start' | 'end';
export type SliderOrientation = 'horizontal' | 'vertical';

@Component({
  selector: 'ui-slider',
  standalone: true,
  templateUrl: './ui-slider.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-slider.component.scss'
})
export class UiSliderComponent {
  private readonly fallbackInputId = createUiId('ui-slider');

  control = input<Field<number> | null>(null);
  rangeControl = input<Field<SliderRangeValue> | null>(null);
  startControl = input<Field<number> | null>(null);
  endControl = input<Field<number> | null>(null);
  label = input<string>('');
  ariaLabel = input<string>('');
  min = input<number>(0);
  max = input<number>(100);
  step = input<number>(1);
  range = input<boolean>(false);
  orientation = input<SliderOrientation>('horizontal');
  showValue = input<boolean>(true);
  showInput = input<boolean>(false);
  showRangeLabels = input<boolean>(true);
  showMarks = input<boolean>(false);
  showTickMarks = input<boolean>(false);
  disabled = input<boolean>(false);
  readonly = input<boolean>(false);
  required = input<boolean>(false);
  hint = input<string>('');
  inputId = input<string>('');
  styleClass = input<string>('');
  wrapperStyleClass = input<string>('');
  requiredMessage = input<string>('');
  valuePrefix = input<string>('');
  valueSuffix = input<string>('');
  valueInputLabel = input<string>('Slider value');
  rangeStartInputLabel = input<string>('Range start value');
  rangeEndInputLabel = input<string>('Range end value');
  locale = input<string>('en-US');
  useGrouping = input<boolean>(false);
  minFractionDigits = input<number | undefined>(undefined);
  maxFractionDigits = input<number | undefined>(undefined);
  marks = input<SliderMark[]>([]);
  segmentColors = input<string[]>([]);

  change = output<number>();
  valueChange = output<number>();
  slideEnd = output<number>();
  rangeChange = output<SliderRangeValue>();
  rangeValueChange = output<SliderRangeValue>();
  rangeSlideEnd = output<SliderRangeValue>();
  onBlur = output<void>();

  protected readonly field = computed(() => this.control()?.());
  protected readonly rangeField = computed(() => this.rangeControl()?.());
  protected readonly startField = computed(() => this.startControl()?.());
  protected readonly endField = computed(() => this.endControl()?.());
  protected readonly resolvedInputId = computed(() => this.inputId() || this.fallbackInputId);
  protected readonly isRange = computed(() => this.range() || Boolean(this.rangeField() || this.startField() && this.endField()));
  protected readonly sliderValue = computed(() => Number(this.field()?.value() ?? this.min()));
  protected readonly rangeStartValue = computed(() => Number(this.rangeField()?.value().start ?? this.startField()?.value() ?? this.min()));
  protected readonly rangeEndValue = computed(() => Number(this.rangeField()?.value().end ?? this.endField()?.value() ?? this.max()));
  protected readonly normalizedRangeStartValue = computed(() => Math.min(this.rangeStartValue(), this.rangeEndValue()));
  protected readonly normalizedRangeEndValue = computed(() => Math.max(this.rangeStartValue(), this.rangeEndValue()));
  protected readonly displayValue = computed(() => {
    if (this.isRange()) {
      return `${this.formatValue(this.normalizedRangeStartValue())} - ${this.formatValue(this.normalizedRangeEndValue())}`;
    }

    return this.formatValue(this.sliderValue());
  });
  protected readonly minDisplayValue = computed(() => this.formatValue(this.min()));
  protected readonly maxDisplayValue = computed(() => this.formatValue(this.max()));
  protected readonly sliderAriaValueText = computed(() => this.formatValue(this.sliderValue()));
  protected readonly rangeStartAriaValueText = computed(() => this.formatValue(this.rangeStartValue()));
  protected readonly rangeEndAriaValueText = computed(() => this.formatValue(this.rangeEndValue()));
  protected readonly numberFormatter = computed(() => new Intl.NumberFormat(this.locale(), {
    minimumFractionDigits: this.minFractionDigits(),
    maximumFractionDigits: this.maxFractionDigits(),
    useGrouping: this.useGrouping()
  }));
  protected readonly displayWith = (value: number): string => this.formatValue(value);
  protected readonly isRequired = computed(() =>
    Boolean(this.field()?.required() || this.rangeField()?.required() || this.startField()?.required() || this.endField()?.required() || this.required())
  );
  protected readonly isDisabled = computed(() =>
    Boolean(this.field()?.disabled() || this.rangeField()?.disabled() || this.startField()?.disabled() || this.endField()?.disabled() || this.disabled())
  );
  protected readonly isReadonly = computed(() =>
    Boolean(this.field()?.readonly() || this.rangeField()?.readonly() || this.startField()?.readonly() || this.endField()?.readonly() || this.readonly())
  );
  protected readonly labelId = computed(() => this.label() ? `${this.resolvedInputId()}-label` : null);
  protected readonly subscriptId = computed(() => this.showErrors() || this.hint() ? `${this.resolvedInputId()}-subscript` : null);
  protected readonly showErrors = computed(() => {
    const field = this.field();
    const rangeField = this.rangeField();
    const startField = this.startField();
    const endField = this.endField();

    return Boolean(
      field && shouldShowErrors(field)
      || rangeField && shouldShowErrors(rangeField)
      || startField && shouldShowErrors(startField)
      || endField && shouldShowErrors(endField)
    );
  });
  protected readonly errorMessage = computed(() => {
    const field = this.field();
    const rangeField = this.rangeField();
    const startField = this.startField();
    const endField = this.endField();
    const messageOptions = { requiredMessage: this.requiredMessage() };

    if (field && shouldShowErrors(field)) {
      return fieldErrorMessage(field, messageOptions);
    }
    if (rangeField && shouldShowErrors(rangeField)) {
      return fieldErrorMessage(rangeField, messageOptions);
    }
    if (startField && shouldShowErrors(startField)) {
      return fieldErrorMessage(startField, messageOptions);
    }
    if (endField && shouldShowErrors(endField)) {
      return fieldErrorMessage(endField, messageOptions);
    }
    return '';
  });
  protected readonly visibleMarks = computed(() => (
    this.marks()
      .filter(mark => Number.isFinite(mark.value))
      .map(mark => ({
        ...mark,
        isActive: this.snapValue(mark.value) === this.snapValue(this.sliderValue()),
        position: this.markPosition(mark.value)
      }))
      .sort((first, second) => first.value - second.value)
  ));
  protected readonly activeMarkColor = computed(() => (
    this.visibleMarks().find(mark => mark.isActive)?.color || 'var(--ds-primary)'
  ));
  protected readonly trackBackground = computed(() => this.segmentTrackBackground());

  handleValueChange(value: number): void {
    if (this.isReadonly()) {
      return;
    }

    this.change.emit(value);
    this.valueChange.emit(value);
  }

  handleRangeValueChange(thumb: SliderThumb, value: number): void {
    if (this.isReadonly()) {
      return;
    }

    const nextValue = this.normalizedRangeValueFor(thumb, value);
    this.commitRangeValue(nextValue);
    this.rangeChange.emit(nextValue);
    this.rangeValueChange.emit(nextValue);
  }

  handleValueInput(event: Event): void {
    const input = uiInputElement(event);
    if (!input) {
      return;
    }

    const value = this.valueFromInput(input.value, this.sliderValue());
    input.value = String(value);
    if (this.isReadonly() || this.isDisabled()) {
      return;
    }

    this.field()?.value.set(value);
    this.field()?.markAsDirty();
    this.change.emit(value);
    this.valueChange.emit(value);
  }

  handleRangeInput(thumb: SliderThumb, event: Event): void {
    const input = uiInputElement(event);
    if (!input) {
      return;
    }

    const fallback = thumb === 'start' ? this.rangeStartValue() : this.rangeEndValue();
    const value = this.valueFromInput(input.value, fallback);
    const nextValue = this.normalizedRangeValueFor(thumb, value);
    const normalizedValue = thumb === 'start' ? nextValue.start : nextValue.end;
    input.value = String(normalizedValue);
    if (this.isReadonly() || this.isDisabled()) {
      return;
    }

    this.commitRangeValue(nextValue);
    this.rangeChange.emit(nextValue);
    this.rangeValueChange.emit(nextValue);
  }

  handleSlideEnd(): void {
    this.field()?.markAsTouched();
    this.slideEnd.emit(this.sliderValue());
  }

  handleRangeSlideEnd(): void {
    this.rangeField()?.markAsTouched();
    this.startField()?.markAsTouched();
    this.endField()?.markAsTouched();
    this.rangeSlideEnd.emit({
      start: this.normalizedRangeStartValue(),
      end: this.normalizedRangeEndValue()
    });
  }

  handleBlur(): void {
    this.field()?.markAsTouched();
    this.rangeField()?.markAsTouched();
    this.startField()?.markAsTouched();
    this.endField()?.markAsTouched();
    this.onBlur.emit();
  }

  private normalizedRangeValueFor(thumb: SliderThumb, value: number): SliderRangeValue {
    const snappedValue = this.snapValue(value);
    const start = thumb === 'start' ? Math.min(snappedValue, this.rangeEndValue()) : this.rangeStartValue();
    const end = thumb === 'end' ? Math.max(snappedValue, this.rangeStartValue()) : this.rangeEndValue();

    return {
      start: this.snapValue(start),
      end: this.snapValue(end)
    };
  }

  private commitRangeValue(value: SliderRangeValue): void {
    const rangeField = this.rangeField();
    if (rangeField) {
      rangeField.value.set(value);
      rangeField.markAsDirty();
      return;
    }

    this.startField()?.value.set(value.start);
    this.endField()?.value.set(value.end);
    this.startField()?.markAsDirty();
    this.endField()?.markAsDirty();
  }

  private valueFromInput(value: string, fallback: number): number {
    const numericValue = Number(value);
    if (!Number.isFinite(numericValue)) {
      return this.snapValue(fallback);
    }

    return this.snapValue(numericValue);
  }

  private snapValue(value: number): number {
    const min = this.min();
    const max = this.max();
    const step = this.step() > 0 ? this.step() : 1;
    const clampedValue = Math.min(Math.max(value, min), max);
    const steppedValue = Math.round((clampedValue - min) / step) * step + min;
    return Math.min(Math.max(steppedValue, min), max);
  }

  private markPosition(value: number): number {
    const range = this.max() - this.min();
    return range <= 0 ? 0 : Math.min(100, Math.max(0, ((value - this.min()) / range) * 100));
  }

  private segmentTrackBackground(): string {
    const colors = this.segmentColors();
    if (!colors.length) {
      return '';
    }

    const segmentSize = 100 / colors.length;
    const stops = colors.flatMap((color, index) => [
      `${color} ${(index * segmentSize).toFixed(2)}%`,
      `${color} ${((index + 1) * segmentSize).toFixed(2)}%`
    ]);
    return `linear-gradient(to right, ${stops.join(', ')})`;
  }
  protected formatValue(value: number): string {
    return `${this.valuePrefix()}${this.numberFormatter().format(value)}${this.valueSuffix()}`;
  }
}
