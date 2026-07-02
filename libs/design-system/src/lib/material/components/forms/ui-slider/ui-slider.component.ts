import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Field, FormField } from '@angular/forms/signals';
import { MatSliderDragEvent, MatSliderModule } from '@angular/material/slider';
import { fieldErrorMessage, shouldShowErrors } from '../shared/signal-field-control';

@Component({
  selector: 'ui-slider',
  standalone: true,
  imports: [FormField, MatSliderModule],
  templateUrl: './ui-slider.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-slider.component.scss'
})
export class UiSliderComponent {
  control = input.required<Field<any>>();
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
  styleClass = input<string>('');
  requiredMessage = input<string>('');

  change = output<number>();
  slideEnd = output<number>();

  protected readonly field = computed(() => this.control()());
  protected readonly sliderValue = computed(() => Number(this.field().value() ?? this.min()));
  protected readonly displayValue = computed(() => this.sliderValue().toString());
  protected readonly isRequired = computed(() => this.field().required() || this.required());
  protected readonly isDisabled = computed(() => this.field().disabled() || this.disabled());
  protected readonly showErrors = computed(() => shouldShowErrors(this.field()));
  protected readonly errorMessage = computed(() => fieldErrorMessage(this.field(), {
    requiredMessage: this.requiredMessage()
  }));

  handleValueChange(value: number): void {
    this.change.emit(value);
  }

  handleSlideEnd(event: MatSliderDragEvent): void {
    this.field().markAsTouched();
    this.slideEnd.emit(event.value);
  }
}
