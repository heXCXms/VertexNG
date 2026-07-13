import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Field, FormField } from '@angular/forms/signals';
import { createUiId } from '@vertexng/design-system-types';
import { uiInputElement } from '../../shared/dom-event-value';
import { filterByKeyFilter } from '../shared/key-filter';
import type { KeyFilterPattern } from '../shared/key-filter';
import { fieldErrorMessage, fieldValueLength, shouldShowErrors } from '../shared/signal-field-control';
import { UiIconComponent } from '../../data-display/ui-icon/ui-icon.component';

export type { KeyFilterPattern } from '../shared/key-filter';
export type InputType = 'text' | 'email' | 'tel' | 'url' | 'search';
export type InputAutocomplete = '' | 'off' | 'name' | 'given-name' | 'family-name' | 'email' | 'username' | 'organization' | 'street-address' | 'postal-code' | 'tel' | 'url' | 'one-time-code';
export type InputMode = '' | 'none' | 'text' | 'decimal' | 'numeric' | 'tel' | 'search' | 'email' | 'url';
export type InputMaskToken = '9' | 'a' | '*';
export type InputAutocapitalize = '' | 'off' | 'none' | 'on' | 'sentences' | 'words' | 'characters';

interface InputRenderView {
  wrapperClasses: string;
  fieldClass: string;
  floatLabel: 'always' | 'auto';
  label: string;
  leftIconClass: string;
  type: InputType;
  inputId: string;
  inputClass: string;
  placeholder: string;
  autocomplete: InputAutocomplete | null;
  autocapitalize: InputAutocapitalize | null;
  inputMode: InputMode | null;
  spellcheck: boolean;
  ariaLabel: string | null;
  ariaLabelledBy: string | null;
  rightIconClass: string;
  canClear: boolean;
  clearButtonAriaLabel: string;
  hint: string;
  hintId: string | null;
  showCharacterCount: boolean;
  countId: string | null;
  characterCount: number;
  maxLength: number | null;
  showErrors: boolean;
  errorId: string | null;
  errorMessage: string;
}

@Component({
  selector: 'ui-input',
  standalone: true,
  imports: [FormField, MatButtonModule, MatFormFieldModule, MatInputModule, UiIconComponent],
  templateUrl: './ui-input.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-input.component.scss'
})
export class UiInputComponent {
  private readonly fallbackInputId = createUiId('ui-input');

  control = input.required<Field<string>>();
  type = input<InputType>('text');
  label = input<string>('');
  placeholder = input<string>('');
  autocomplete = input<InputAutocomplete>('');
  autocapitalize = input<InputAutocapitalize>('');
  spellcheck = input<boolean>(false);
  inputMode = input<InputMode>('');
  disabled = input<boolean>(false);
  readonly = input<boolean>(false);
  required = input<boolean>(false);
  floatLabel = input<boolean>(false);
  hint = input<string>('');
  inputId = input<string>('');
  maxLength = input<number | null>(null);
  showCharacterCount = input<boolean>(false);
  showClear = input<boolean>(false);
  leftIcon = input<string>('');
  rightIcon = input<string>('');
  ariaLabel = input<string>('');
  ariaLabelledBy = input<string>('');
  styleClass = input<string>('');
  inputStyleClass = input<string>('');
  keyToFilter = input<RegExp | KeyFilterPattern | null | undefined>(undefined);
  keyFilter = input<RegExp | KeyFilterPattern | null | undefined>(undefined);
  mask = input<string>('');
  requiredMessage = input<string>('');
  minLengthMessage = input<string>('');
  maxLengthMessage = input<string>('');
  patternMessage = input<string>('');

  onInput = output<Event>();
  onValueChange = output<string>();
  onBlur = output<void>();
  onFocus = output<void>();
  onClear = output<void>();

  protected readonly field = computed(() => this.control()());
  protected readonly resolvedInputId = computed(() => this.inputId() || this.fallbackInputId);
  protected readonly isRequired = computed(() => this.field().required() || this.required());
  protected readonly isDisabled = computed(() => this.field().disabled() || this.disabled());
  protected readonly isReadonly = computed(() => this.field().readonly() || this.readonly());
  protected readonly characterCount = computed(() => fieldValueLength(this.field().value()));
  protected readonly hasValue = computed(() => fieldValueLength(this.field().value()) > 0);
  protected readonly hasCharacterCount = computed(() => this.showCharacterCount() && this.maxLength() != null);
  protected readonly canClear = computed(() => this.showClear() && this.hasValue() && !this.isDisabled() && !this.isReadonly());
  protected readonly shouldFloatLabel = computed(() => this.floatLabel() || !!this.leftIcon());
  protected readonly showErrors = computed(() => shouldShowErrors(this.field()));
  protected readonly wrapperClasses = computed(() => [
    'ui-input-wrapper',
    this.isDisabled() ? 'is-disabled' : '',
    this.isReadonly() ? 'is-readonly' : '',
    this.showErrors() ? 'is-invalid' : '',
    this.styleClass()
  ].filter(Boolean).join(' '));
  protected readonly hintId = computed(() => this.hint() ? `${this.resolvedInputId()}-hint` : null);
  protected readonly countId = computed(() => this.hasCharacterCount() ? `${this.resolvedInputId()}-count` : null);
  protected readonly errorId = computed(() => this.showErrors() ? `${this.resolvedInputId()}-error` : null);
  protected readonly resolvedAriaLabel = computed(() => this.ariaLabel() || null);
  protected readonly resolvedAriaLabelledBy = computed(() => this.ariaLabelledBy() || null);
  protected readonly clearButtonAriaLabel = computed(() => this.label() ? `Clear ${this.label()}` : 'Clear input');
  protected readonly resolvedInputMode = computed<InputMode>(() => this.inputMode() || this.inferInputMode());
  protected readonly errorMessage = computed(() => fieldErrorMessage(this.field(), {
    requiredMessage: this.requiredMessage(),
    minLengthMessage: this.minLengthMessage(),
    maxLengthMessage: this.maxLengthMessage(),
    patternMessage: this.patternMessage()
  }));
  protected readonly inputView = computed<InputRenderView>(() => ({
    wrapperClasses: this.wrapperClasses(),
    fieldClass: 'ui-input-field',
    floatLabel: this.shouldFloatLabel() ? 'always' : 'auto',
    label: this.label(),
    leftIconClass: this.leftIcon(),
    type: this.type(),
    inputId: this.resolvedInputId(),
    inputClass: this.inputStyleClass(),
    placeholder: this.placeholder(),
    autocomplete: this.autocomplete() || null,
    autocapitalize: this.autocapitalize() || null,
    inputMode: this.resolvedInputMode() || null,
    spellcheck: this.spellcheck(),
    ariaLabel: this.resolvedAriaLabel(),
    ariaLabelledBy: this.resolvedAriaLabelledBy(),
    rightIconClass: this.rightIcon(),
    canClear: this.canClear(),
    clearButtonAriaLabel: this.clearButtonAriaLabel(),
    hint: this.hint(),
    hintId: this.hintId(),
    showCharacterCount: this.hasCharacterCount(),
    countId: this.countId(),
    characterCount: this.characterCount(),
    maxLength: this.maxLength(),
    showErrors: this.showErrors(),
    errorId: this.errorId(),
    errorMessage: this.errorMessage()
  }));

  handleBlur(): void {
    this.field().markAsTouched();
    this.onBlur.emit();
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

    const inputElement = uiInputElement(event);
    if (!inputElement) {
      return;
    }

    if (!this.canApplyText(inputElement, inputEvent.data)) {
      event.preventDefault();
    }
  }

  handleInput(event: Event): void {
    this.onInput.emit(event);
    const inputElement = uiInputElement(event);
    if (!inputElement) {
      return;
    }

    const normalizedValue = this.normalizeValue(inputElement.value);
    if (normalizedValue !== inputElement.value) {
      inputElement.value = normalizedValue;
    }
    if (this.field().value() !== normalizedValue) {
      this.field().value.set(normalizedValue);
      this.field().markAsDirty();
    }
    this.onValueChange.emit(normalizedValue);
  }

  handlePaste(event: ClipboardEvent): void {
    if (this.isDisabled() || this.isReadonly()) {
      event.preventDefault();
      return;
    }

    const inputElement = uiInputElement(event);
    if (!inputElement) {
      return;
    }

    const pastedText = event.clipboardData?.getData('text') ?? '';
    const nextValue = this.normalizeValue(this.applyTextAtSelection(inputElement, pastedText));
    if (!nextValue) {
      event.preventDefault();
      return;
    }

    event.preventDefault();
    inputElement.value = nextValue;
    this.field().value.set(nextValue);
    this.field().markAsDirty();
    this.onValueChange.emit(nextValue);
  }

  clear(event?: MouseEvent): void {
    event?.preventDefault();
    event?.stopPropagation();
    if (this.isDisabled() || this.isReadonly()) {
      return;
    }

    this.field().value.set('');
    this.field().markAsDirty();
    this.onValueChange.emit('');
    this.onClear.emit();
  }

  private filterValue(value: string): string {
    return filterByKeyFilter(value, this.keyFilter() ?? this.keyToFilter());
  }

  private inferInputMode(): InputMode {
    if (this.type() === 'email') {
      return 'email';
    }

    if (this.type() === 'tel' || this.maskHasOnlyNumericSlots()) {
      return 'tel';
    }

    if (this.type() === 'url') {
      return 'url';
    }

    if (this.type() === 'search') {
      return 'search';
    }

    const filter = this.keyFilter() ?? this.keyToFilter();
    if (filter === 'int' || filter === 'pint') {
      return 'numeric';
    }

    if (filter === 'num' || filter === 'pnum') {
      return 'decimal';
    }

    if (filter === 'email') {
      return 'email';
    }

    return '';
  }

  private normalizeValue(value: string): string {
    return this.applyMaxLength(this.applyMask(this.filterValue(value)));
  }

  private applyMaxLength(value: string): string {
    const maxLength = this.maxLength();
    return maxLength == null ? value : value.slice(0, Math.max(0, maxLength));
  }

  private canApplyText(inputElement: HTMLInputElement, text: string): boolean {
    if (!this.filterValue(text)) {
      return false;
    }

    const currentValue = this.normalizeValue(inputElement.value);
    const nextValue = this.normalizeValue(this.applyTextAtSelection(inputElement, text));
    return nextValue !== currentValue || (inputElement.selectionStart ?? 0) !== (inputElement.selectionEnd ?? 0);
  }

  private applyTextAtSelection(inputElement: HTMLInputElement, text: string): string {
    const selectionStart = inputElement.selectionStart ?? inputElement.value.length;
    const selectionEnd = inputElement.selectionEnd ?? selectionStart;
    return `${inputElement.value.slice(0, selectionStart)}${text}${inputElement.value.slice(selectionEnd)}`;
  }

  private applyMask(value: string): string {
    const mask = this.mask();
    if (!mask) {
      return value;
    }

    const sourceCharacters = Array.from(value).filter(char => this.matchesAnyMaskToken(char));
    let sourceIndex = 0;
    let maskedValue = '';

    for (const maskCharacter of Array.from(mask)) {
      if (!this.isMaskToken(maskCharacter)) {
        if (sourceIndex < sourceCharacters.length) {
          maskedValue += maskCharacter;
        }
        continue;
      }

      const nextIndex = this.nextMatchingMaskIndex(sourceCharacters, sourceIndex, maskCharacter);
      if (nextIndex < 0) {
        break;
      }

      maskedValue += sourceCharacters[nextIndex];
      sourceIndex = nextIndex + 1;
    }

    return maskedValue;
  }

  private maskHasOnlyNumericSlots(): boolean {
    const tokenCharacters = Array.from(this.mask()).filter(char => this.isMaskToken(char));
    return tokenCharacters.length > 0 && tokenCharacters.every(char => char === '9');
  }

  private nextMatchingMaskIndex(characters: string[], startIndex: number, token: InputMaskToken): number {
    for (let index = startIndex; index < characters.length; index += 1) {
      if (this.matchesMaskToken(characters[index], token)) {
        return index;
      }
    }

    return -1;
  }

  private matchesAnyMaskToken(char: string): boolean {
    return this.matchesMaskToken(char, '9') || this.matchesMaskToken(char, 'a');
  }

  private matchesMaskToken(char: string, token: InputMaskToken): boolean {
    if (token === '9') {
      return /[0-9]/.test(char);
    }
    if (token === 'a') {
      return /[a-zA-Z]/.test(char);
    }
    return /[a-zA-Z0-9]/.test(char);
  }

  private isMaskToken(char: string): char is InputMaskToken {
    return char === '9' || char === 'a' || char === '*';
  }
}
