import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Field, FormField } from '@angular/forms/signals';
import { fieldErrorMessage, fieldValueLength, shouldShowErrors } from '../shared/signal-field-control';

@Component({
  selector: 'ui-textarea',
  standalone: true,
  imports: [FormField, MatFormFieldModule, MatInputModule],
  templateUrl: './ui-textarea.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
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
  inputId = input<string>(`ui-textarea-${Math.random().toString(36).substring(7)}`);
  rows = input<number>(3);
  cols = input<number>(30);
  autoResize = input<boolean>(false);
  maxLength = input<number | null>(null);
  showCharCount = input<boolean>(false);
  requiredMessage = input<string>('');
  minLengthMessage = input<string>('');
  maxLengthMessage = input<string>('');

  onBlur = output<void>();
  onFocus = output<void>();

  protected readonly field = computed(() => this.control()());
  protected readonly isRequired = computed(() => this.field().required() || this.required());
  protected readonly isDisabled = computed(() => this.field().disabled() || this.disabled());
  protected readonly isReadonly = computed(() => this.field().readonly() || this.readonly());

  protected readonly characterCount = computed(() => fieldValueLength(this.field().value()));
  protected readonly hasCharacterCount = computed(() => this.showCharCount() && this.maxLength() != null);
  protected readonly showErrors = computed(() => shouldShowErrors(this.field()));
  protected readonly errorMessage = computed(() => fieldErrorMessage(this.field(), {
    requiredMessage: this.requiredMessage(),
    minLengthMessage: this.minLengthMessage(),
    maxLengthMessage: this.maxLengthMessage()
  }));

  handleBlur(): void {
    this.onBlur.emit();
  }
}
