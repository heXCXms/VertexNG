import { UiIconComponent } from '../../data-display/ui-icon/ui-icon.component';
import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Field } from '@angular/forms/signals';
import { createUiId } from '@vertexng/design-system-types';
import { uiInputElement } from '../../shared/dom-event-value';
import { stopUiEvent } from '../shared/dom-event';
import { filterByKeyFilter } from '../shared/key-filter';
import type { KeyFilterPattern } from '../shared/key-filter';
import { fieldErrorMessage, shouldShowErrors } from '../shared/signal-field-control';

export type ButtonLayout = 'stacked' | 'horizontal' | 'vertical';
export type NumberMode = 'decimal' | 'currency';
export type CurrencyDisplay = 'symbol' | 'code' | 'narrowSymbol' | 'name';
export type InputSize = 'small' | 'large' | undefined;
export type InputWidth = 'sm' | 'md' | 'lg' | 'full';
export type TextAlign = 'left' | 'center' | 'right';

@Component({
  selector: 'ui-input-number',
  standalone: true,
  imports: [UiIconComponent, MatButtonModule, MatFormFieldModule, MatInputModule],
  templateUrl: './ui-number.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-number.component.scss'
})
export class UiInputNumberComponent {
  private readonly fallbackInputId = createUiId('ui-number');
  private readonly draftValue = signal<string | null>(null);

  control = input.required<Field<number | null>>();
  label = input<string>('');
  placeholder = input<string>('');
  disabled = input<boolean>(false);
  readonly = input<boolean>(false);
  required = input<boolean>(false);
  inputId = input<string>('');
  floatLabel = input<boolean>(false);
  min = input<number | undefined>(undefined);
  max = input<number | undefined>(undefined);
  step = input<number>(1);
  minFractionDigits = input<number | undefined>(undefined);
  maxFractionDigits = input<number | undefined>(undefined);
  allowEmpty = input<boolean>(true);
  showButtons = input<boolean>(false);
  showClear = input<boolean>(false);
  buttonLayout = input<ButtonLayout>('stacked');
  prefix = input<string>('');
  suffix = input<string>('');
  currency = input<string | undefined>(undefined);
  mode = input<NumberMode>('decimal');
  currencyDisplay = input<CurrencyDisplay>('symbol');
  locale = input<string>('en-US');
  useGrouping = input<boolean>(false);
  allowDecimal = input<boolean>(true);
  allowNegative = input<boolean | null>(null);
  keyFilter = input<RegExp | KeyFilterPattern | null | undefined>(undefined);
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
  onPaste = output<ClipboardEvent>();
  onClear = output<void>();

  protected readonly field = computed(() => this.control()());
  protected readonly resolvedInputId = computed(() => this.inputId() || this.fallbackInputId);
  protected readonly hasValue = computed(() => this.field().value() != null);
  protected readonly inputValue = computed(() => this.draftValue() ?? this.fieldValueForInput());
  protected readonly isRequired = computed(() => this.field().required() || this.required());
  protected readonly isDisabled = computed(() => this.field().disabled() || this.disabled());
  protected readonly isReadonly = computed(() => this.field().readonly() || this.readonly());
  protected readonly effectivePrefix = computed(() => this.currency() ? this.currencyPrefix() : this.prefix());
  protected readonly hasAffix = computed(() => !!this.effectivePrefix() || !!this.suffix());
  protected readonly shouldFloatLabel = computed(() => this.floatLabel() || !!this.effectivePrefix() || !!this.suffix());
  protected readonly canDecrement = computed(() => !this.isDisabled() && !this.isReadonly() && this.isWithinStepBounds(-this.step()));
  protected readonly canIncrement = computed(() => !this.isDisabled() && !this.isReadonly() && this.isWithinStepBounds(this.step()));
  protected readonly effectiveKeyFilter = computed<RegExp | KeyFilterPattern>(() => this.keyFilter() ?? (this.canUseNegativeValues() ? 'num' : 'pnum'));
  protected readonly showErrors = computed(() => shouldShowErrors(this.field()));
  protected readonly subscriptId = computed(() => this.showErrors() || this.hint() ? `${this.resolvedInputId()}-subscript` : null);
  protected readonly wrapperClasses = computed(() => [
    'ui-input-number-wrapper',
    `width-${this.inputWidth()}`,
    `text-${this.textAlign()}`,
    this.hasAffix() ? 'has-affix' : '',
    this.noBorder() ? 'no-border' : '',
    this.intact() ? 'intact' : '',
    this.showButtons() ? `buttons-${this.buttonLayout()}` : '',
    this.styleClass()
  ].filter(Boolean).join(' '));
  protected readonly clearButtonAriaLabel = computed(() => this.label() ? `Clear ${this.label()}` : 'Clear number');
  protected readonly increaseButtonAriaLabel = computed(() => this.label() ? `Increase ${this.label()}` : 'Increase value');
  protected readonly decreaseButtonAriaLabel = computed(() => this.label() ? `Decrease ${this.label()}` : 'Decrease value');
  protected readonly errorMessage = computed(() => fieldErrorMessage(this.field(), {
    requiredMessage: this.requiredMessage(),
    minMessage: this.minMessage(),
    maxMessage: this.maxMessage(),
    patternMessage: this.patternMessage()
  }));

  handleInput(event: Event): void {
    this.onInput.emit(event);
    const inputElement = uiInputElement(event);
    if (!inputElement) {
      return;
    }

    const sanitizedValue = this.sanitizeInputValue(inputElement.value);
    if (sanitizedValue !== inputElement.value) {
      inputElement.value = sanitizedValue;
    }

    this.draftValue.set(sanitizedValue);

    if (this.isTransientValue(sanitizedValue)) {
      return;
    }

    const normalizedValue = this.parseInputValue(sanitizedValue);
    if (normalizedValue !== this.field().value()) {
      this.field().value.set(normalizedValue);
      this.field().markAsDirty();
    }
    this.onValueChange.emit(normalizedValue);
  }

  handleBeforeInput(event: Event): void {
    if (this.isDisabled() || this.isReadonly()) {
      event.preventDefault();
      return;
    }

    const inputEvent = event as InputEvent;
    if (!inputEvent.data || inputEvent.inputType.startsWith('delete')) {
      return;
    }

    if (!this.canAcceptText(inputEvent.data)) {
      event.preventDefault();
    }
  }

  handlePaste(event: ClipboardEvent): void {
    this.onPaste.emit(event);
    if (this.isDisabled() || this.isReadonly()) {
      event.preventDefault();
      return;
    }

    const inputElement = uiInputElement(event);
    if (!inputElement) {
      event.preventDefault();
      return;
    }

    const pastedValue = this.sanitizeInputValue(event.clipboardData?.getData('text') ?? '');
    if (!pastedValue) {
      event.preventDefault();
      return;
    }

    event.preventDefault();
    const selectionStart = inputElement.selectionStart ?? inputElement.value.length;
    const selectionEnd = inputElement.selectionEnd ?? selectionStart;
    inputElement.value = this.sanitizeInputValue(`${inputElement.value.slice(0, selectionStart)}${pastedValue}${inputElement.value.slice(selectionEnd)}`);
    this.commitInputElementValue(inputElement);
  }

  handleKeyDown(event: KeyboardEvent): void {
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.stepBy(this.step());
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.stepBy(-this.step());
      return;
    }

    this.onKeyDown.emit(event);
  }

  handleFocus(event: FocusEvent): void {
    const inputElement = uiInputElement(event);
    if (inputElement) {
      this.draftValue.set(inputElement.value);
    }
    this.onFocus.emit(event);
  }

  handleBlur(event: Event): void {
    const inputElement = uiInputElement(event);
    if (inputElement) {
      this.normalizeFieldValue(inputElement);
    }
    this.draftValue.set(null);
    this.field().markAsTouched();
    this.onBlur.emit(event);
  }

  clear(event?: MouseEvent): void {
    stopUiEvent(event);
    if (this.isDisabled() || this.isReadonly()) {
      return;
    }

    this.field().value.set(null);
    this.draftValue.set(null);
    this.field().markAsDirty();
    this.onValueChange.emit(null);
    this.onClear.emit();
  }

  stepBy(amount: number, event?: MouseEvent): void {
    stopUiEvent(event);
    if (this.isDisabled() || this.isReadonly()) {
      return;
    }

    const current = this.field().value() ?? 0;
    const nextValue = this.normalizeNumber(current + amount);
    this.field().value.set(nextValue);
    this.draftValue.set(null);
    this.field().markAsDirty();
    this.onValueChange.emit(nextValue);
  }

  private isWithinStepBounds(amount: number): boolean {
    const current = this.field().value() ?? 0;
    return this.clampValue(current + amount) !== current || (this.allowEmpty() && this.field().value() == null);
  }

  private normalizeFieldValue(inputElement: HTMLInputElement): void {
    if (this.isDisabled() || this.isReadonly()) {
      return;
    }

    const rawValue = this.sanitizeInputValue(inputElement.value);
    const currentValue = rawValue === '' ? null : Number(rawValue);
    if (currentValue == null || Number.isNaN(currentValue)) {
      if (this.allowEmpty()) {
        this.field().value.set(null);
        this.onValueChange.emit(null);
        return;
      }

      const fallbackValue = this.normalizeNumber(this.min() ?? 0);
      inputElement.value = this.formatInputValue(fallbackValue);
      this.field().value.set(fallbackValue);
      this.field().markAsDirty();
      this.onValueChange.emit(fallbackValue);
      return;
    }

    const normalizedValue = this.normalizeNumber(currentValue);
    inputElement.value = this.formatInputValue(normalizedValue);
    if (normalizedValue !== this.field().value()) {
      this.field().value.set(normalizedValue);
      this.field().markAsDirty();
      this.onValueChange.emit(normalizedValue);
    }
  }

  private normalizeNumber(value: number): number {
    return this.applyFractionDigits(this.clampValue(value));
  }

  private clampValue(value: number): number {
    const min = this.min();
    const max = this.max();
    if (min != null && value < min) {
      return min;
    }
    if (max != null && value > max) {
      return max;
    }
    return value;
  }

  private applyFractionDigits(value: number): number {
    const maxFractionDigits = this.maxFractionDigits();
    if (maxFractionDigits == null) {
      return value;
    }

    const multiplier = 10 ** maxFractionDigits;
    return Math.round(value * multiplier) / multiplier;
  }

  private formatInputValue(value: number): string {
    const minFractionDigits = this.minFractionDigits();
    if (minFractionDigits == null) {
      return String(value);
    }

    return value.toFixed(minFractionDigits);
  }

  private commitInputElementValue(inputElement: HTMLInputElement): void {
    this.draftValue.set(inputElement.value);
    const normalizedValue = this.parseInputValue(inputElement.value);
    if (normalizedValue !== this.field().value()) {
      this.field().value.set(normalizedValue);
      this.field().markAsDirty();
    }
    this.onValueChange.emit(normalizedValue);
  }

  private parseInputValue(value: string): number | null {
    const nextValue = value === '' ? null : Number(value);
    return nextValue == null || Number.isNaN(nextValue) ? null : nextValue;
  }

  private isTransientValue(value: string): boolean {
    return value === '-' || value === '.' || value === '-.' || value.endsWith('.');
  }

  private fieldValueForInput(): string {
    const value = this.field().value();
    return value == null ? '' : this.formatInputValue(value);
  }

  private sanitizeInputValue(value: string): string {
    const filteredValue = filterByKeyFilter(value, this.effectiveKeyFilter());
    let sanitizedValue = '';
    let hasDecimal = false;

    for (const char of Array.from(filteredValue)) {
      if (char === '-') {
        if (!this.canUseNegativeValues() || sanitizedValue.length > 0 || sanitizedValue.includes('-')) {
          continue;
        }
        sanitizedValue += char;
        continue;
      }

      if (char === '.') {
        if (!this.allowDecimal() || hasDecimal) {
          continue;
        }
        hasDecimal = true;
        sanitizedValue += char;
        continue;
      }

      sanitizedValue += char;
    }

    return sanitizedValue;
  }

  private canAcceptText(value: string): boolean {
    return this.sanitizeInputValue(value) === value;
  }

  private canUseNegativeValues(): boolean {
    const allowNegative = this.allowNegative();
    if (allowNegative != null) {
      return allowNegative;
    }

    const min = this.min();
    return min == null || min < 0;
  }

  private currencyPrefix(): string {
    const currency = this.currency();
    if (!currency) {
      return '';
    }

    try {
      const parts = new Intl.NumberFormat(this.locale(), {
        style: 'currency',
        currency,
        currencyDisplay: this.currencyDisplay(),
        useGrouping: this.useGrouping()
      }).formatToParts(0);

      return parts.find(part => part.type === 'currency')?.value ?? currency;
    } catch {
      return currency;
    }
  }
}
