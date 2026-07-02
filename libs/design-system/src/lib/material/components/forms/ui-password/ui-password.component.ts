import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Field, FormField } from '@angular/forms/signals';
import { fieldErrorMessage, shouldShowErrors } from '../shared/signal-field-control';

@Component({
  selector: 'ui-password',
  standalone: true,
  imports: [FormField, MatButtonModule, MatFormFieldModule, MatInputModule],
  templateUrl: './ui-password.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-password.component.scss'
})
export class UiPasswordComponent {
  protected showPassword = signal(false);

  control = input.required<Field<string>>();
  label = input<string>('');
  placeholder = input<string>('');
  disabled = input<boolean>(false);
  required = input<boolean>(false);
  floatLabel = input<boolean>(false);
  hint = input<string>('');
  inputId = input<string>(`ui-password-${Math.random().toString(36).substring(7)}`);
  styleClass = input<string>('');
  toggleMask = input<boolean>(true);
  feedback = input<boolean>(true);
  promptLabel = input<string>('Enter a password');
  weakLabel = input<string>('Weak');
  mediumLabel = input<string>('Medium');
  strongLabel = input<string>('Strong');
  requiredMessage = input<string>('');
  minLengthMessage = input<string>('');
  patternMessage = input<string>('');

  onBlur = output<void>();
  onFocus = output<void>();

  protected readonly field = computed(() => this.control()());
  protected readonly isRequired = computed(() => this.field().required() || this.required());
  protected readonly isDisabled = computed(() => this.field().disabled() || this.disabled());
  protected readonly showErrors = computed(() => shouldShowErrors(this.field()));
  protected readonly errorMessage = computed(() => fieldErrorMessage(this.field(), {
    requiredMessage: this.requiredMessage(),
    minLengthMessage: this.minLengthMessage(),
    patternMessage: this.patternMessage()
  }));

  protected readonly passwordStrength = computed(() => {
    const value = String(this.field().value() ?? '');
    let score = 0;
    if (value.length >= 8) score++;
    if (/[A-Z]/.test(value)) score++;
    if (/[0-9]/.test(value)) score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;
    if (!value) return this.promptLabel();
    if (score <= 1) return this.weakLabel();
    if (score <= 3) return this.mediumLabel();
    return this.strongLabel();
  });

  protected readonly passwordStrengthState = computed<'prompt' | 'weak' | 'medium' | 'strong'>(() => {
    const value = String(this.field().value() ?? '');
    let score = 0;
    if (value.length >= 8) score++;
    if (/[A-Z]/.test(value)) score++;
    if (/[0-9]/.test(value)) score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;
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

  handleBlur(): void {
    this.onBlur.emit();
  }
}
