import { UiIconComponent } from '../../data-display/ui-icon/ui-icon.component';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { TextFieldModule } from '@angular/cdk/text-field';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Field, FormField } from '@angular/forms/signals';
import { createUiId } from '@vertexng/design-system-types';
import { uiTextareaElement } from '../../shared/dom-event-value';
import { UiMaterialInputErrorStateDirective } from '../shared/material-input-error-state';
import { fieldErrorMessage, fieldValueLength, shouldShowErrors } from '../shared/signal-field-control';

export type TextareaResize = 'vertical' | 'none' | 'both';

interface TextareaRenderView {
  wrapperClasses: string;
  floatLabel: 'always' | 'auto';
  label: string;
  required: boolean;
  useNativeFormField: boolean;
  inputId: string;
  value: string;
  placeholder: string;
  readonly: boolean;
  disabled: boolean;
  rows: number;
  cols: number;
  autoResize: boolean;
  autoResizeMinRows: number | null;
  autoResizeMaxRows: number | null;
  showErrors: boolean;
  canClear: boolean;
  clearButtonAriaLabel: string;
  hint: string;
  hintId: string | null;
  showCharacterCount: boolean;
  countId: string | null;
  characterCount: number;
  maxLength: number | null;
  errorId: string | null;
  errorMessage: string;
}

@Component({
  selector: 'ui-textarea',
  standalone: true,
  imports: [UiIconComponent, FormField, MatButtonModule, MatFormFieldModule, MatInputModule, TextFieldModule, UiMaterialInputErrorStateDirective],
  templateUrl: './ui-textarea.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-textarea.component.scss'
})
export class UiTextareaComponent {
  control = input.required<Field<string>>();
  label = input<string>('');
  placeholder = input<string>('');
  disabled = input<boolean>(false);
  readonly = input<boolean>(false);
  required = input<boolean>(false);
  floatLabel = input<boolean>(false);
  hint = input<string>('');
  inputId = input<string>(createUiId('ui-textarea'));
  rows = input<number>(3);
  cols = input<number>(30);
  autoResize = input<boolean>(false);
  autoResizeMinRows = input<number | null>(null);
  autoResizeMaxRows = input<number | null>(null);
  resize = input<TextareaResize>('vertical');
  maxLength = input<number | null>(null);
  showCharCount = input<boolean>(false);
  showCharacterCount = input<boolean>(false);
  showClear = input<boolean>(false);
  requiredMessage = input<string>('');
  minLengthMessage = input<string>('');
  maxLengthMessage = input<string>('');

  onInput = output<Event>();
  onValueChange = output<string>();
  onBlur = output<void>();
  onFocus = output<void>();
  onClear = output<void>();

  protected readonly field = computed(() => this.control()());
  protected readonly wrapperClasses = computed(() => [
    'ui-textarea-wrapper',
    `resize-${this.resize()}`,
    this.isDisabled() ? 'is-disabled' : '',
    this.isReadonly() ? 'is-readonly' : ''
  ].filter(Boolean).join(' '));
  protected readonly isRequired = computed(() => this.field().required() || this.required());
  protected readonly isDisabled = computed(() => this.field().disabled() || this.disabled());
  protected readonly isReadonly = computed(() => this.field().readonly() || this.readonly());
  protected readonly useNativeFormField = computed(() => !this.disabled() && !this.readonly());

  protected readonly characterCount = computed(() => fieldValueLength(this.field().value()));
  protected readonly hasValue = computed(() => this.characterCount() > 0);
  protected readonly hasCharacterCount = computed(() => (this.showCharCount() || this.showCharacterCount()) && this.maxLength() != null);
  protected readonly canClear = computed(() => this.showClear() && this.hasValue() && !this.isDisabled() && !this.isReadonly());
  protected readonly showErrors = computed(() => shouldShowErrors(this.field()));
  protected readonly hintId = computed(() => this.hint() ? `${this.inputId()}-hint` : null);
  protected readonly countId = computed(() => this.hasCharacterCount() ? `${this.inputId()}-count` : null);
  protected readonly errorId = computed(() => this.showErrors() ? `${this.inputId()}-error` : null);
  protected readonly clearButtonAriaLabel = computed(() => this.label() ? `Clear ${this.label()}` : 'Clear textarea');
  protected readonly errorMessage = computed(() => fieldErrorMessage(this.field(), {
    requiredMessage: this.requiredMessage(),
    minLengthMessage: this.minLengthMessage(),
    maxLengthMessage: this.maxLengthMessage()
  }));
  protected readonly textareaView = computed<TextareaRenderView>(() => ({
    wrapperClasses: this.wrapperClasses(),
    floatLabel: this.floatLabel() ? 'always' : 'auto',
    label: this.label(),
    required: this.isRequired(),
    useNativeFormField: this.useNativeFormField(),
    inputId: this.inputId(),
    value: this.field().value(),
    placeholder: this.placeholder(),
    readonly: this.isReadonly(),
    disabled: this.isDisabled(),
    rows: this.rows(),
    cols: this.cols(),
    autoResize: this.autoResize(),
    autoResizeMinRows: this.autoResizeMinRows(),
    autoResizeMaxRows: this.autoResizeMaxRows(),
    showErrors: this.showErrors(),
    canClear: this.canClear(),
    clearButtonAriaLabel: this.clearButtonAriaLabel(),
    hint: this.hint(),
    hintId: this.hintId(),
    showCharacterCount: this.hasCharacterCount(),
    countId: this.countId(),
    characterCount: this.characterCount(),
    maxLength: this.maxLength(),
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
    }
  }

  handleLockedInteraction(event: Event): void {
    if (this.isDisabled() || this.isReadonly()) {
      event.preventDefault();
    }
  }

  handleInput(event: Event): void {
    const textareaElement = uiTextareaElement(event);
    if (!textareaElement) {
      return;
    }

    if (this.isDisabled() || this.isReadonly()) {
      textareaElement.value = this.field().value();
      return;
    }

    this.onInput.emit(event);
    const nextValue = this.normalizeValue(textareaElement.value);
    if (nextValue !== textareaElement.value) {
      textareaElement.value = nextValue;
      this.field().value.set(nextValue);
      this.field().markAsDirty();
    }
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

  private normalizeValue(value: string): string {
    const maxLength = this.maxLength();
    return maxLength == null ? value : value.slice(0, Math.max(0, maxLength));
  }
}
