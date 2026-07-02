import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Field, FormField } from '@angular/forms/signals';
import { fieldErrorMessage, shouldShowErrors } from '../shared/signal-field-control';

export type ButtonLayout = 'stacked' | 'horizontal' | 'vertical';
export type NumberMode = 'decimal' | 'currency';
export type InputSize = 'small' | 'large' | undefined;
export type InputWidth = 'sm' | 'md' | 'lg' | 'full';
export type TextAlign = 'left' | 'center' | 'right';

@Component({
  selector: 'ui-input-number',
  standalone: true,
  imports: [FormField, MatButtonModule, MatFormFieldModule, MatInputModule],
  templateUrl: './ui-number.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-number.component.scss'
})
export class UiInputNumberComponent {
  control = input.required<Field<number | null>>();
  label = input<string>('');
  placeholder = input<string>('');
  disabled = input<boolean>(false);
  readonly = input<boolean>(false);
  required = input<boolean>(false);
  inputId = input<string>(`ui-number-${Math.random().toString(36).substring(7)}`);
  floatLabel = input<boolean>(false);
  min = input<number | undefined>(undefined);
  max = input<number | undefined>(undefined);
  step = input<number>(1);
  minFractionDigits = input<number | undefined>(undefined);
  maxFractionDigits = input<number | undefined>(undefined);
  allowEmpty = input<boolean>(true);
  showButtons = input<boolean>(false);
  buttonLayout = input<ButtonLayout>('stacked');
  prefix = input<string>('');
  suffix = input<string>('');
  currency = input<string | undefined>(undefined);
  mode = input<NumberMode>('decimal');
  locale = input<string>('en-US');
  useGrouping = input<boolean>(false);
  inputWidth = input<InputWidth>('full');
  textAlign = input<TextAlign>('left');
  noBorder = input<boolean>(false);
  intact = input<boolean>(false);
  styleClass = input<string>('');
  inputStyleClass = input<string>('');
  hint = input<string>('');
  requiredMessage = input<string>('');
  minMessage = input<string>('');
  maxMessage = input<string>('');
  patternMessage = input<string>('');

  onInput = output<Event>();
  onValueChange = output<number | null>();
  onBlur = output<Event>();
  onFocus = output<Event>();
  onKeyDown = output<KeyboardEvent>();
  onClear = output<void>();

  protected readonly field = computed(() => this.control()());
  protected readonly isRequired = computed(() => this.field().required() || this.required());
  protected readonly isDisabled = computed(() => this.field().disabled() || this.disabled());
  protected readonly isReadonly = computed(() => this.field().readonly() || this.readonly());
  protected readonly effectivePrefix = computed(() => this.currency() ? `${this.currency()} ` : this.prefix());
  protected readonly showErrors = computed(() => shouldShowErrors(this.field()));
  protected readonly errorMessage = computed(() => fieldErrorMessage(this.field(), {
    requiredMessage: this.requiredMessage(),
    minMessage: this.minMessage(),
    maxMessage: this.maxMessage(),
    patternMessage: this.patternMessage()
  }));

  handleInput(event: Event): void {
    this.onInput.emit(event);
    const inputElement = event.target as HTMLInputElement;
    const nextValue = inputElement.value === '' ? null : Number(inputElement.value);
    const normalizedValue = Number.isNaN(nextValue) ? null : nextValue;
    this.onValueChange.emit(normalizedValue);
  }

  handleBlur(event: Event): void {
    this.onBlur.emit(event);
  }

  clear(): void {
    this.field().value.set(null);
    this.field().markAsDirty();
    this.onClear.emit();
  }

  stepBy(amount: number): void {
    const current = this.field().value() ?? 0;
    const nextValue = current + amount;
    this.field().value.set(nextValue);
    this.field().markAsDirty();
    this.onValueChange.emit(nextValue);
  }
}
