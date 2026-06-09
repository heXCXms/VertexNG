import { Component, input, output, model, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { FloatLabelModule } from 'primeng/floatlabel';
import {Textarea} from 'primeng/textarea';

export type FloatLabelVariant = 'in' | 'over' | 'on';

@Component({
  selector: 'ui-textarea',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, FloatLabelModule, Textarea],
  template: `
    <div class="ui-textarea-wrapper" [class.has-error]="hasError()">
      @if (floatLabel()) {
        <p-floatlabel [variant]="floatLabelVariant()">
          <ng-container *ngTemplateOutlet="textareaInput" />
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
        <ng-container *ngTemplateOutlet="textareaInput" />
      }

      <ng-template #textareaInput>
        <textarea
          pTextarea
          [formControl]="activeControl()"
          [id]="inputId()"
          [placeholder]="placeholder()"
          [rows]="rows()"
          [cols]="cols()"
          [autoResize]="activeControl().value !== null && activeControl().value !== undefined && autoResize()"
          [attr.maxlength]="maxLength()"
          (blur)="handleBlur()"
          (focus)="onFocus.emit()"
        ></textarea>
      </ng-template>

      <div class="ui-textarea-footer">
        @if (hint() && !hasError()) {
          <small class="ui-hint">{{ hint() }}</small>
        }
        @if (hasError()) {
          <small class="ui-error">{{ errorMessage() }}</small>
        }
        @if (showCharCount() && maxLength()) {
          <small class="ui-char-count">{{ (this.activeControl().value ?? '').length }}/{{ maxLength() }}</small>
        }
      </div>
    </div>
  `,
  styles: [`
    .ui-textarea-wrapper {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      width: 100%;

      .ui-label {
        font-weight: 500;
        color: #1e293b;
        .required-mark { color: red; margin-left: 2px; }
      }

      .ui-textarea-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .ui-hint { color: #64748b; font-size: 0.875rem; }
      .ui-error { color: red; font-size: 0.875rem; }
      .ui-char-count { color: #64748b; font-size: 0.75rem; margin-left: auto; }

      &.has-error {
        textarea { border-color: red !important; }
      }

      textarea { width: 100%; }
    }
  `]
})
export class UiTextareaComponent {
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
  inputId = input<string>(`ui-textarea-${Math.random().toString(36).substring(7)}`);

  rows = input<number>(3);
  cols = input<number>(30);
  autoResize = input<boolean>(false);
  maxLength = input<number | null>(null);
  showCharCount = input<boolean>(false);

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
    if (errors['maxlength']) return `Maximum ${errors['maxlength'].requiredLength} characters`;
    return 'Invalid value';
  });

  handleBlur(): void {
    this.activeControl().markAsTouched();
    this.onBlur.emit();
  }
}
