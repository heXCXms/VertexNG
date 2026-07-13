import { ChangeDetectionStrategy, Component, computed, input, output, signal, viewChild } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Field } from '@angular/forms/signals';
import { createUiId } from '@vertexng/design-system-types';
import { UiPopoverComponent } from '../../overlays/ui-popover/ui-popover.component';
import { uiInputElement } from '../../shared/dom-event-value';
import { filterByKeyFilter } from '../shared/key-filter';
import type { KeyFilterPattern } from '../shared/key-filter';
import { fieldErrorMessage, shouldShowErrors } from '../shared/signal-field-control';
import { UiIconComponent } from '../../data-display/ui-icon/ui-icon.component';

export type PasswordAutocomplete = 'current-password' | 'new-password' | 'one-time-code' | 'off';
export type PasswordFeedbackDisplay = 'inline' | 'popup';
type PasswordStrengthState = 'prompt' | 'weak' | 'medium' | 'strong';

interface PasswordRequirement {
  label: string;
  met: boolean;
}

interface PasswordFeedbackView {
  heading: string;
  hint: string;
  panelId: string;
  requirements: PasswordRequirement[];
  requirementsId: string;
  state: PasswordStrengthState;
  statusClass: string;
  strength: string;
  strengthPercent: number;
}

interface PasswordRenderView {
  wrapperClasses: string;
  fieldClasses: string;
  label: string;
  placeholder: string;
  inputId: string;
  inputType: 'password' | 'text';
  value: string;
  autocomplete: PasswordAutocomplete;
  disabled: boolean;
  readonly: boolean;
  required: boolean;
  floatLabel: 'always' | 'auto';
  maxLength: number | null;
  describedBy: string | null;
  invalid: boolean;
  toggleMask: boolean;
  visibilityToggleLabel: string;
  showPassword: boolean;
  subscriptId: string | null;
  hint: string;
  errorMessage: string;
  showErrors: boolean;
  showInlineFeedback: boolean;
  showPopupFeedback: boolean;
  feedbackHeading: string;
}

@Component({
  selector: 'ui-password',
  standalone: true,
  imports: [MatButtonModule, MatFormFieldModule, MatInputModule, NgTemplateOutlet, UiPopoverComponent, UiIconComponent],
  templateUrl: './ui-password.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-password.component.scss'
})
export class UiPasswordComponent {
  protected showPassword = signal(false);
  protected isFocused = signal(false);
  protected hasInteracted = signal(false);
  private readonly fallbackInputId = createUiId('ui-password');
  private readonly feedbackPopover = viewChild<UiPopoverComponent>('feedbackPopover');

  control = input.required<Field<string>>();
  label = input<string>('');
  placeholder = input<string>('');
  disabled = input<boolean>(false);
  readonly = input<boolean>(false);
  required = input<boolean>(false);
  floatLabel = input<boolean>(false);
  hint = input<string>('');
  inputId = input<string>('');
  styleClass = input<string>('');
  toggleMask = input<boolean>(true);
  autocomplete = input<PasswordAutocomplete>('current-password');
  keyFilter = input<RegExp | KeyFilterPattern | null | undefined>(undefined);
  maxLength = input<number | null>(null);
  feedback = input<boolean>(true);
  feedbackDisplay = input<PasswordFeedbackDisplay>('inline');
  minLength = input<number>(8);
  feedbackHeading = input<string>('Password strength');
  promptLabel = input<string>('Enter a password');
  weakLabel = input<string>('Weak');
  mediumLabel = input<string>('Medium');
  strongLabel = input<string>('Strong');
  feedbackHint = input<string>('Use at least 8 characters with uppercase letters, numbers, or symbols.');
  lengthRequirementLabel = input<string>('At least 8 characters');
  uppercaseRequirementLabel = input<string>('One uppercase letter');
  numberRequirementLabel = input<string>('One number');
  symbolRequirementLabel = input<string>('One symbol');
  requiredMessage = input<string>('');
  minLengthMessage = input<string>('');
  patternMessage = input<string>('');

  onInput = output<Event>();
  onPaste = output<ClipboardEvent>();
  onValueChange = output<string>();
  onBlur = output<void>();
  onFocus = output<void>();

  protected readonly field = computed(() => this.control()());
  protected readonly value = computed(() => String(this.field().value() ?? ''));
  protected readonly resolvedInputId = computed(() => this.inputId() || `${this.fallbackInputId}-input`);
  protected readonly isRequired = computed(() => this.field().required() || this.required());
  protected readonly isDisabled = computed(() => this.field().disabled() || this.disabled());
  protected readonly isReadonly = computed(() => this.field().readonly() || this.readonly());
  protected readonly wrapperClasses = computed(() => [
    'ui-password-wrapper',
    this.isDisabled() ? 'is-disabled' : '',
    this.isReadonly() ? 'is-readonly' : '',
    this.feedbackDisplay() === 'popup' ? 'has-popup-feedback' : ''
  ].filter(Boolean).join(' '));
  protected readonly fieldClasses = computed(() => [
    'ui-password-field',
    this.styleClass()
  ].filter(Boolean).join(' '));
  protected readonly visibilityToggleLabel = computed(() => this.showPassword() ? 'Hide password' : 'Show password');
  protected readonly feedbackPanelId = computed(() => `${this.resolvedInputId()}-feedback`);
  protected readonly feedbackRequirementsId = computed(() => `${this.resolvedInputId()}-requirements`);
  protected readonly subscriptId = computed(() => this.showErrors() || this.hint() ? `${this.resolvedInputId()}-subscript` : null);
  protected readonly describedBy = computed(() => [
    this.subscriptId(),
    this.showInlineFeedback() ? this.feedbackPanelId() : null
  ].filter(Boolean).join(' ') || null);
  protected readonly showInlineFeedback = computed(() => this.feedback() && this.feedbackDisplay() === 'inline');
  protected readonly showPopupFeedback = computed(() => this.feedback() && this.feedbackDisplay() === 'popup' && !this.isDisabled());
  protected readonly feedbackView = computed<PasswordFeedbackView>(() => {
    const state = this.passwordStrengthState();

    return {
      heading: this.feedbackHeading(),
      hint: this.feedbackHint(),
      panelId: this.feedbackPanelId(),
      requirements: this.passwordRequirements(),
      requirementsId: this.feedbackRequirementsId(),
      state,
      statusClass: `is-${state}`,
      strength: this.passwordStrength(),
      strengthPercent: this.passwordStrengthPercent()
    };
  });
  protected readonly normalizedMaxLength = computed(() => {
    const maxLength = this.maxLength();
    return typeof maxLength === 'number' && Number.isFinite(maxLength) && maxLength > 0 ? Math.floor(maxLength) : null;
  });
  protected readonly normalizedMinLength = computed(() => {
    const minLength = this.minLength();
    return Number.isFinite(minLength) && minLength > 0 ? Math.floor(minLength) : 0;
  });
  protected readonly showRequiredEmptyError = computed(() =>
    this.isRequired() &&
    this.value().trim().length === 0 &&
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
      patternMessage: this.patternMessage()
    });
  });
  protected readonly passwordView = computed<PasswordRenderView>(() => {
    const showPassword = this.showPassword();

    return {
      wrapperClasses: this.wrapperClasses(),
      fieldClasses: this.fieldClasses(),
      label: this.label(),
      placeholder: this.placeholder(),
      inputId: this.resolvedInputId(),
      inputType: showPassword ? 'text' : 'password',
      value: this.value(),
      autocomplete: this.autocomplete(),
      disabled: this.isDisabled(),
      readonly: this.isReadonly(),
      required: this.isRequired(),
      floatLabel: this.floatLabel() ? 'always' : 'auto',
      maxLength: this.normalizedMaxLength(),
      describedBy: this.describedBy(),
      invalid: this.showErrors(),
      toggleMask: this.toggleMask(),
      visibilityToggleLabel: this.visibilityToggleLabel(),
      showPassword,
      subscriptId: this.subscriptId(),
      hint: this.hint(),
      errorMessage: this.errorMessage(),
      showErrors: this.showErrors(),
      showInlineFeedback: this.showInlineFeedback(),
      showPopupFeedback: this.showPopupFeedback(),
      feedbackHeading: this.feedbackHeading()
    };
  });

  protected readonly passwordRequirements = computed<PasswordRequirement[]>(() => {
    const value = this.passwordValue();

    return [
      { label: this.lengthRequirementLabel(), met: value.length >= this.normalizedMinLength() },
      { label: this.uppercaseRequirementLabel(), met: /[A-Z]/.test(value) },
      { label: this.numberRequirementLabel(), met: /[0-9]/.test(value) },
      { label: this.symbolRequirementLabel(), met: /[^A-Za-z0-9]/.test(value) }
    ];
  });

  protected readonly passwordStrength = computed(() => {
    const value = this.passwordValue();
    const score = this.passwordScore();

    if (!value) return this.promptLabel();
    if (score <= 1) return this.weakLabel();
    if (score <= 3) return this.mediumLabel();
    return this.strongLabel();
  });

  protected readonly passwordStrengthState = computed<PasswordStrengthState>(() => {
    const value = this.passwordValue();
    const score = this.passwordScore();

    if (!value) return 'prompt';
    if (score <= 1) return 'weak';
    if (score <= 3) return 'medium';
    return 'strong';
  });

  protected readonly passwordStrengthPercent = computed(() => {
    const state = this.passwordStrengthState();
    if (state === 'strong') return 100;
    if (state === 'medium') return 66;
    if (state === 'weak') return 33;
    return 0;
  });

  handleInput(event: Event): void {
    if (this.isDisabled() || this.isReadonly()) {
      return;
    }

    const inputElement = uiInputElement(event);
    if (!inputElement) {
      return;
    }

    const nextValue = this.filterValue(inputElement.value);
    if (inputElement.value !== nextValue) {
      inputElement.value = nextValue;
    }
    if (nextValue !== this.field().value()) {
      this.field().value.set(nextValue);
      this.field().markAsDirty();
    }
    this.onInput.emit(event);
    this.onValueChange.emit(nextValue);
  }

  handleBlur(): void {
    this.hasInteracted.set(true);
    this.isFocused.set(false);
    this.feedbackPopover()?.hide();
    this.field().markAsTouched();
    this.onBlur.emit();
  }

  handleFocus(event?: Event): void {
    this.isFocused.set(true);
    this.showFeedbackPopover(event);
    this.onFocus.emit();
  }

  protected showFeedbackPopover(event?: Event): void {
    const popover = this.feedbackPopover();
    const target = event?.currentTarget instanceof HTMLElement ? event.currentTarget : null;
    if (this.showPopupFeedback() && event && target && popover) {
      popover.show(event, target);
    }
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

    if (this.filterValue(inputEvent.data) !== inputEvent.data) {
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

    const pastedValue = this.filterValue(event.clipboardData?.getData('text') ?? '');
    if (!pastedValue) {
      event.preventDefault();
      return;
    }

    event.preventDefault();
    const start = inputElement.selectionStart ?? inputElement.value.length;
    const end = inputElement.selectionEnd ?? inputElement.value.length;
    const nextValue = this.filterValue(`${inputElement.value.slice(0, start)}${pastedValue}${inputElement.value.slice(end)}`);
    inputElement.value = nextValue;
    this.hasInteracted.set(true);
    this.field().value.set(nextValue);
    this.field().markAsDirty();
    this.onValueChange.emit(nextValue);
  }

  toggleVisibility(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (this.isDisabled()) {
      return;
    }
    this.showPassword.update(value => !value);
  }

  private passwordValue(): string {
    return this.value();
  }

  private passwordScore(): number {
    return this.passwordRequirements().filter(requirement => requirement.met).length;
  }

  private filterValue(value: string): string {
    const filteredValue = filterByKeyFilter(value, this.keyFilter());
    const maxLength = this.normalizedMaxLength();

    return maxLength ? filteredValue.slice(0, maxLength) : filteredValue;
  }
}
