import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Field, FormField } from '@angular/forms/signals';
import { fieldErrorMessage, fieldValueLength, shouldShowErrors } from '../shared/signal-field-control';

export type InputType = 'text' | 'email' | 'tel' | 'url';
export type KeyFilterPattern = 'int' | 'pint' | 'num' | 'pnum' | 'hex' | 'email' | 'alpha' | 'alphanum';

@Component({
  selector: 'ui-input',
  standalone: true,
  imports: [FormField, MatFormFieldModule, MatInputModule],
  templateUrl: './ui-input.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-input.component.scss'
})
export class UiInputComponent {
  control = input.required<Field<string>>();
  type = input<InputType>('text');
  label = input<string>('');
  placeholder = input<string>('');
  disabled = input<boolean>(false);
  readonly = input<boolean>(false);
  required = input<boolean>(false);
  floatLabel = input<boolean>(false);
  hint = input<string>('');
  inputId = input<string>(`ui-input-${Math.random().toString(36).substring(7)}`);
  maxLength = input<number | null>(null);
  showCharacterCount = input<boolean>(false);
  leftIcon = input<string>('');
  rightIcon = input<string>('');
  keyToFilter = input<RegExp | KeyFilterPattern | null | undefined>(undefined);
  requiredMessage = input<string>('');
  minLengthMessage = input<string>('');
  maxLengthMessage = input<string>('');
  patternMessage = input<string>('');

  onBlur = output<void>();
  onFocus = output<void>();

  protected readonly field = computed(() => this.control()());
  protected readonly isRequired = computed(() => this.field().required() || this.required());
  protected readonly isDisabled = computed(() => this.field().disabled() || this.disabled());
  protected readonly isReadonly = computed(() => this.field().readonly() || this.readonly());
  protected readonly characterCount = computed(() => fieldValueLength(this.field().value()));
  protected readonly hasCharacterCount = computed(() => this.showCharacterCount() && this.maxLength() != null);
  protected readonly showErrors = computed(() => shouldShowErrors(this.field()));
  protected readonly errorMessage = computed(() => fieldErrorMessage(this.field(), {
    requiredMessage: this.requiredMessage(),
    minLengthMessage: this.minLengthMessage(),
    maxLengthMessage: this.maxLengthMessage(),
    patternMessage: this.patternMessage()
  }));

  handleBlur(): void {
    this.onBlur.emit();
  }

  handleInput(event: Event): void {
    const inputElement = event.target as HTMLInputElement;
    const filteredValue = this.filterValue(inputElement.value);
    if (filteredValue !== inputElement.value) {
      inputElement.value = filteredValue;
      this.field().value.set(filteredValue);
      this.field().markAsDirty();
    }
  }

  private filterValue(value: string): string {
    const filter = this.keyToFilter();
    if (!filter) {
      return value;
    }
    if (filter instanceof RegExp) {
      return Array.from(value).filter(char => filter.test(char)).join('');
    }

    const patterns: Record<KeyFilterPattern, RegExp> = {
      int: /[-0-9]/,
      pint: /[0-9]/,
      num: /[-0-9.]/,
      pnum: /[0-9.]/,
      hex: /[0-9a-fA-F]/,
      email: /[a-zA-Z0-9._%+\-@]/,
      alpha: /[a-zA-Z]/,
      alphanum: /[a-zA-Z0-9]/
    };

    return Array.from(value).filter(char => patterns[filter].test(char)).join('');
  }
}
