import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, input, output, signal, viewChildren } from '@angular/core';
import { Field } from '@angular/forms/signals';
import { createUiId } from '@vertexng/design-system-types';
import { uiInputElement } from '../../shared/dom-event-value';
import { filterByKeyFilter } from '../shared/key-filter';
import type { KeyFilterPattern } from '../shared/key-filter';
import { fieldErrorMessage, shouldShowErrors } from '../shared/signal-field-control';

export type { KeyFilterPattern } from '../shared/key-filter';
export type OtpInputMode = 'numeric' | 'decimal' | 'email' | 'text';
export type OtpSize = 'sm' | 'md' | 'lg';

interface OtpSlotView {
  index: number;
  id: string;
  character: string;
  type: 'password' | 'text';
  inputMode: OtpInputMode;
  disabled: boolean;
  readonly: boolean;
  required: boolean;
  autocomplete: 'one-time-code' | 'off';
  ariaLabel: string;
  ariaDescribedBy: string | null;
  ariaInvalid: 'true' | null;
  ariaReadonly: 'true' | null;
  showSeparator: boolean;
}

interface OtpRenderView {
  wrapperClasses: string;
  ariaLabel: string | null;
  ariaLabelledBy: string | null;
  ariaDescribedBy: string | null;
  ariaInvalid: 'true' | null;
  label: string;
  labelId: string | null;
  required: boolean;
  slots: OtpSlotView[];
  showErrors: boolean;
  errorMessage: string;
  hint: string;
  subscriptId: string | null;
}

@Component({
  selector: 'ui-otp',
  standalone: true,
  templateUrl: './ui-otp.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-otp.component.scss'
})
export class UiOtpComponent {
  private readonly otpInputs = viewChildren<ElementRef<HTMLInputElement>>('otpInput');
  private readonly fallbackInputId = createUiId('ui-otp');
  protected readonly hasInteracted = signal(false);

  control = input.required<Field<string>>();
  length = input<number>(6);
  label = input<string>('');
  hint = input<string>('');
  ariaLabel = input<string>('');
  ariaLabelledBy = input<string>('');
  disabled = input<boolean>(false);
  readonly = input<boolean>(false);
  required = input<boolean>(false);
  mask = input<boolean>(false);
  integerOnly = input<boolean>(true);
  keyFilter = input<RegExp | KeyFilterPattern | null | undefined>(undefined);
  size = input<OtpSize>('md');
  separatorEvery = input<number>(0);
  inputId = input<string>('');
  autocomplete = input<boolean>(true);
  autoFocus = input<boolean>(false);
  styleClass = input<string>('');
  requiredMessage = input<string>('');
  minLengthMessage = input<string>('');
  maxLengthMessage = input<string>('');
  patternMessage = input<string>('');

  valueChange = output<string>();
  complete = output<string>();
  onBlur = output<void>();
  onFocus = output<number>();
  onInput = output<Event>();
  onPaste = output<ClipboardEvent>();

  protected readonly field = computed(() => this.control()());
  protected readonly normalizedLength = computed(() => Math.max(1, Math.floor(this.length())));
  protected readonly slots = computed(() => Array.from({ length: this.normalizedLength() }, (_, index) => index));
  protected readonly isRequired = computed(() => this.field().required() || this.required());
  protected readonly isDisabled = computed(() => this.field().disabled() || this.disabled());
  protected readonly isReadonly = computed(() => this.field().readonly() || this.readonly());
  protected readonly value = computed(() => this.filterValue(String(this.field().value() ?? '')).slice(0, this.normalizedLength()));
  protected readonly characters = computed(() => this.slots().map(index => this.value()[index] ?? ''));
  protected readonly inputType = computed(() => this.mask() ? 'password' : 'text');
  protected readonly resolvedInputId = computed(() => this.inputId() || this.fallbackInputId);
  protected readonly resolvedKeyFilter = computed<RegExp | KeyFilterPattern>(() => this.keyFilter() ?? (this.integerOnly() ? 'pint' : 'alphanum'));
  protected readonly inputMode = computed<OtpInputMode>(() => {
    const filter = this.resolvedKeyFilter();
    if (filter instanceof RegExp) {
      return 'text';
    }
    if (filter === 'email') {
      return 'email';
    }
    if (filter === 'num' || filter === 'pnum') {
      return 'decimal';
    }
    if (filter === 'int' || filter === 'pint') {
      return 'numeric';
    }
    return 'text';
  });
  protected readonly labelId = computed(() => this.label() ? `${this.resolvedInputId()}-label` : null);
  protected readonly groupAriaLabelledBy = computed(() => this.ariaLabelledBy() || this.labelId());
  protected readonly groupAriaLabel = computed(() => this.groupAriaLabelledBy() ? null : (this.ariaLabel() || null));
  protected readonly subscriptId = computed(() => this.showErrors() || this.hint() ? `${this.resolvedInputId()}-subscript` : null);
  protected readonly describedBy = computed(() => this.subscriptId());
  protected readonly slotViews = computed<OtpSlotView[]>(() => {
    const length = this.normalizedLength();
    const characters = this.characters();
    const separatorEvery = this.separatorEvery();
    const autocomplete = this.autocomplete();
    const inputId = this.resolvedInputId();
    const type = this.inputType();
    const inputMode = this.inputMode();
    const disabled = this.isDisabled();
    const readonly = this.isReadonly();
    const required = this.isRequired();
    const ariaDescribedBy = this.subscriptId();
    const ariaInvalid = this.showErrors() ? 'true' : null;
    const ariaReadonly = readonly ? 'true' : null;

    return Array.from({ length }, (_, index) => ({
      index,
      id: `${inputId}-${index}`,
      character: characters[index] ?? '',
      type,
      inputMode,
      disabled,
      readonly,
      required,
      autocomplete: autocomplete && index === 0 ? 'one-time-code' : 'off',
      ariaLabel: this.label()
        ? `${this.label()} character ${index + 1} of ${length}`
        : `Character ${index + 1} of ${length}`,
      ariaDescribedBy,
      ariaInvalid,
      ariaReadonly,
      showSeparator: separatorEvery > 0 && index < length - 1 && (index + 1) % separatorEvery === 0
    }));
  });
  protected readonly wrapperClasses = computed(() => [
    'ui-otp-wrapper',
    `ui-otp-wrapper--${this.size()}`,
    this.isDisabled() ? 'is-disabled' : '',
    this.isReadonly() ? 'is-readonly' : '',
    this.showErrors() ? 'is-invalid' : '',
    this.styleClass()
  ].filter(Boolean).join(' '));
  protected readonly showRequiredEmptyError = computed(() =>
    this.isRequired() &&
    this.value().length === 0 &&
    (this.hasInteracted() || this.field().dirty() || this.field().touched())
  );
  protected readonly showErrors = computed(() => this.showRequiredEmptyError() || shouldShowErrors(this.field()));
  protected readonly errorMessage = computed(() => {
    if (this.showRequiredEmptyError()) {
      return this.requiredMessage() || 'This field is required';
    }

    return fieldErrorMessage(this.field(), {
      requiredMessage: this.requiredMessage(),
      minLengthMessage: this.minLengthMessage(),
      maxLengthMessage: this.maxLengthMessage(),
      patternMessage: this.patternMessage()
    });
  });
  protected readonly otpView = computed<OtpRenderView>(() => ({
    wrapperClasses: this.wrapperClasses(),
    ariaLabel: this.groupAriaLabel(),
    ariaLabelledBy: this.groupAriaLabelledBy(),
    ariaDescribedBy: this.describedBy(),
    ariaInvalid: this.showErrors() ? 'true' : null,
    label: this.label(),
    labelId: this.labelId(),
    required: this.isRequired(),
    slots: this.slotViews(),
    showErrors: this.showErrors(),
    errorMessage: this.errorMessage(),
    hint: this.hint(),
    subscriptId: this.subscriptId()
  }));
  private readonly focusOnAutoFocus = effect(() => {
    if (this.autoFocus() && !this.isDisabled() && !this.isReadonly()) {
      this.focusSlot(0);
    }
  });

  protected handleBeforeInput(index: number, event: Event): void {
    if (this.isDisabled() || this.isReadonly()) {
      event.preventDefault();
      return;
    }

    const inputEvent = event as InputEvent;
    if (!inputEvent.data || inputEvent.inputType.startsWith('delete')) {
      return;
    }

    if (
      index === this.normalizedLength() - 1
      && this.otpInputs().every(input => input.nativeElement.value.length > 0)
    ) {
      event.preventDefault();
      return;
    }

    if (this.filterValue(inputEvent.data) !== inputEvent.data) {
      event.preventDefault();
    }
  }

  protected handleInput(index: number, event: Event): void {
    this.hasInteracted.set(true);
    this.onInput.emit(event);
    const inputElement = uiInputElement(event);
    if (!inputElement) {
      return;
    }

    if (this.isDisabled() || this.isReadonly()) {
      inputElement.value = this.characters()[index] ?? '';
      return;
    }

    if (
      index === this.normalizedLength() - 1
      && this.value().length === this.normalizedLength()
      && inputElement.value !== this.characters()[index]
    ) {
      inputElement.value = this.characters()[index] ?? '';
      return;
    }

    const nextCharacters = [...this.characters()];
    const inputValue = this.filterValue(inputElement.value);
    if (!inputValue) {
      nextCharacters[index] = '';
      this.commitValue(nextCharacters.join(''));
      return;
    }

    for (let offset = 0; offset < inputValue.length && index + offset < this.normalizedLength(); offset += 1) {
      nextCharacters[index + offset] = inputValue[offset];
    }

    const nextValue = nextCharacters.join('');
    this.commitValue(nextValue);
    const nextIndex = Math.min(index + inputValue.length, this.normalizedLength() - 1);
    this.focusSlot(nextIndex, nextValue.length < this.normalizedLength());
  }

  protected handleKeyDown(index: number, event: KeyboardEvent): void {
    if (this.isDisabled() || this.isReadonly()) {
      return;
    }

    if (
      event.key.length === 1
      && index === this.normalizedLength() - 1
      && this.otpInputs().every(input => input.nativeElement.value.length > 0)
    ) {
      event.preventDefault();
      return;
    }

    if ((event.key === 'Delete' || event.key === 'Backspace') && this.characters()[index]) {
      event.preventDefault();
      const nextCharacters = [...this.characters()];
      nextCharacters[index] = '';
      this.commitValue(nextCharacters.join(''));
      return;
    }

    if (event.key === 'Backspace' && !this.characters()[index] && index > 0) {
      event.preventDefault();
      const nextCharacters = [...this.characters()];
      nextCharacters[index - 1] = '';
      this.commitValue(nextCharacters.join(''));
      this.focusSlot(index - 1);
      return;
    }

    if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault();
      this.focusSlot(index - 1);
      return;
    }

    if (event.key === 'Home') {
      event.preventDefault();
      this.focusSlot(0);
      return;
    }

    if (event.key === 'End') {
      event.preventDefault();
      this.focusSlot(this.normalizedLength() - 1);
      return;
    }

    if (event.key === 'ArrowRight' && index < this.normalizedLength() - 1) {
      event.preventDefault();
      this.focusSlot(index + 1);
    }
  }

  protected handlePaste(index: number, event: ClipboardEvent): void {
    this.onPaste.emit(event);
    if (this.isDisabled() || this.isReadonly()) {
      event.preventDefault();
      return;
    }

    const pastedValue = this.filterValue(event.clipboardData?.getData('text') ?? '');
    event.preventDefault();
    if (!pastedValue) {
      return;
    }

    this.hasInteracted.set(true);
    const nextCharacters = this.characters().map((character, characterIndex) => characterIndex < index ? character : '');
    for (let offset = 0; offset < pastedValue.length && index + offset < this.normalizedLength(); offset += 1) {
      nextCharacters[index + offset] = pastedValue[offset];
    }

    const nextValue = nextCharacters.join('');
    this.commitValue(nextValue);
    const nextIndex = Math.min(index + pastedValue.length, this.normalizedLength() - 1);
    this.focusSlot(nextIndex, nextValue.length < this.normalizedLength());
  }

  protected handleFocus(index: number): void {
    this.onFocus.emit(index);
  }

  protected handleBlur(): void {
    this.hasInteracted.set(true);
    this.field().markAsTouched();
    this.onBlur.emit();
  }

  private commitValue(value: string): void {
    const nextValue = this.filterValue(value).slice(0, this.normalizedLength());
    this.field().value.set(nextValue);
    this.field().markAsDirty();
    this.valueChange.emit(nextValue);
    if (nextValue.length === this.normalizedLength()) {
      this.complete.emit(nextValue);
    }
  }

  private filterValue(value: string): string {
    return filterByKeyFilter(value, this.resolvedKeyFilter());
  }

  private focusSlot(index: number, selectValue = true): void {
    const inputElement = this.otpInputs()[index]?.nativeElement;
    inputElement?.focus();
    if (selectValue) {
      inputElement?.select();
    } else {
      const caretPosition = inputElement?.value.length ?? 0;
      inputElement?.setSelectionRange(caretPosition, caretPosition);
    }
  }
}
