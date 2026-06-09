import { Component, input, output, model, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { PasswordModule } from 'primeng/password';
import { FloatLabelModule } from 'primeng/floatlabel';

export type FloatLabelVariant = 'in' | 'over' | 'on';

@Component({
  selector: 'ui-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, PasswordModule, FloatLabelModule],
  template: `
    <div class="ui-password-wrapper" [class.has-error]="hasError()">
      @if (floatLabel()) {
        <p-floatlabel [variant]="floatLabelVariant()">
          <ng-container *ngTemplateOutlet="passwordInput" />
          <label [for]="inputId()">{{ label() }}</label>
        </p-floatlabel>
      } @else {
        @if (label()) {
          <label [for]="inputId()" class="ui-label">
            {{ label() }}
            @if (required()) {
              <span class="required-mark">*</span>
            }
          </label>
        }
        <ng-container *ngTemplateOutlet="passwordInput" />
      }

      <ng-template #passwordInput>
        <p-password
          [formControl]="activeControl()"
          [inputId]="inputId()"
          [placeholder]="placeholder()"
          [toggleMask]="toggleMask()"
          [feedback]="feedback()"
          [promptLabel]="promptLabel()"
          [weakLabel]="weakLabel()"
          [mediumLabel]="mediumLabel()"
          [strongLabel]="strongLabel()"
          [styleClass]="styleClass()"
          (onBlur)="handleBlur()"
          (onFocus)="onFocus.emit()"
        />
      </ng-template>

      @if (hint() && !hasError()) {
        <small class="ui-hint">{{ hint() }}</small>
      }
      @if (hasError()) {
        <small class="ui-error">{{ errorMessage() }}</small>
      }
    </div>
  `,
  styles: [`
    .ui-password-wrapper {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      width: 100%;

      .ui-label {
        font-weight: 500;
        color: #1e293b;
        .required-mark { color: red; margin-left: 2px; }
      }

      .ui-hint { color: #64748b; font-size: 0.875rem; }
      .ui-error { color: red; font-size: 0.875rem; }

      &.has-error {
        ::ng-deep .p-password-input { border-color: red !important; }
      }

      p-password { width: 100%; }
    }
  `]
})
export class UiPasswordComponent {
  protected internalControl = new FormControl('');

  control = input<FormControl | null>(null);
  label = input<string>('');
  placeholder = input<string>('');
  disabled = input<boolean>(false);
  required = input<boolean>(false);
  floatLabel = input<boolean>(false);
  floatLabelVariant = input<FloatLabelVariant>('in');
  hint = input<string>('');
  error = input<string>('');
  inputId = input<string>(`ui-password-${Math.random().toString(36).substring(7)}`);
  styleClass = input<string>('');

  toggleMask = input<boolean>(true);
  feedback = input<boolean>(true);
  promptLabel = input<string>('Enter a password');
  weakLabel = input<string>('Weak');
  mediumLabel = input<string>('Medium');
  strongLabel = input<string>('Strong');

  onBlur = output<void>();
  onFocus = output<void>();
  valueChange = output<string>();

  value = model<string>('');

  constructor() {
    effect(() => {
      const val = this.value();
      if (this.internalControl.value !== val && !this.control()) {
        this.internalControl.setValue(val, { emitEvent: false });
      }
    });

    effect(() => {
      const isDisabled = this.disabled();
      if (!this.control()) {
        isDisabled ? this.internalControl.disable({ emitEvent: false }) : this.internalControl.enable({ emitEvent: false });
      }
    });

    this.internalControl.valueChanges.subscribe(val => {
      if (!this.control()) {
        this.value.set(val ?? '');
        this.valueChange.emit(val ?? '');
      }
    });
  }

  activeControl = computed(() => this.control() ?? this.internalControl);

  hasError = computed(() => {
    if (this.error()) return true;
    const ctrl = this.activeControl();
    return ctrl.invalid && (ctrl.dirty || ctrl.touched);
  });

  errorMessage = computed(() => {
    if (this.error()) return this.error();
    const errors = this.activeControl().errors;
    if (!errors) return '';
    if (errors['required']) return 'This field is required';
    if (errors['minlength']) return `Minimum ${errors['minlength'].requiredLength} characters`;
    if (errors['pattern']) return 'Password does not meet requirements';
    return 'Invalid password';
  });

  handleBlur(): void {
    this.activeControl().markAsTouched();
    this.onBlur.emit();
  }
}
