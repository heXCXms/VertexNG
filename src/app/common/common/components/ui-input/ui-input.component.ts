import { Component, input, output, model, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { FloatLabelModule } from 'primeng/floatlabel';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import {KeyFilter} from 'primeng/keyfilter';
import {KeyFilterPattern} from 'primeng/keyfilter/keyfilter.interface';

export type InputType = 'text' | 'email' | 'tel' | 'url';
export type FloatLabelVariant = 'in' | 'over' | 'on';

@Component({
  selector: 'ui-input',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    InputTextModule,
    FloatLabelModule,
    IconFieldModule,
    InputIconModule,
    KeyFilter
  ],
  template: `
    <div class="ui-input-wrapper" [class.has-error]="hasError()">
      @if (floatLabel()) {
        <p-floatlabel [variant]="floatLabelVariant()">
          <ng-container *ngTemplateOutlet="inputTemplate" />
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
        <ng-container *ngTemplateOutlet="inputTemplate" />
      }

      <ng-template #inputTemplate>
        @if (leftIcon() || rightIcon()) {
          <p-iconfield [iconPosition]="leftIcon() ? 'left' : 'right'">
            @if (leftIcon()) {
              <p-inputicon [styleClass]="leftIcon()" />
            }
            <ng-container *ngTemplateOutlet="basicInput" />
            @if (rightIcon()) {
              <p-inputicon [styleClass]="rightIcon()" />
            }
          </p-iconfield>
        } @else {
          <ng-container *ngTemplateOutlet="basicInput" />
        }
      </ng-template>

      <ng-template #basicInput>
        <input
          pInputText
          [type]="type()"
          [pKeyFilter]="keyToFilter()"
          [formControl]="activeControl()"
          [id]="inputId()"
          [readOnly]="readonly()"
          [placeholder]="placeholder()"
          [attr.maxlength]="maxLength()"
          (blur)="handleBlur()"
          (focus)="onFocus.emit()"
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
    .ui-input-wrapper {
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
        input { border-color: red !important; }
      }

      input, p-iconfield { width: 100%; }
    }
  `]
})
export class UiInputComponent {
  protected internalControl = new FormControl('');

  control = input<FormControl | null>(null);
  type = input<InputType>('text');
  label = input<string>('');
  placeholder = input<string>('');
  disabled = input<boolean>(false);
  readonly = input<boolean>(false);
  required = input<boolean>(false);
  floatLabel = input<boolean>(false);
  floatLabelVariant = input<FloatLabelVariant>('in');
  hint = input<string>('');
  error = input<string>('');
  inputId = input<string>(`ui-input-${Math.random().toString(36).substring(7)}`);
  maxLength = input<number | null>(null);
  leftIcon = input<string>('');
  rightIcon = input<string>('');
  keyToFilter = input<RegExp | KeyFilterPattern | null | undefined>(undefined);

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
    if (errors['email']) return 'Invalid email format';
    if (errors['pattern']) return 'Invalid format';
    return 'Invalid value';
  });

  handleBlur(): void {
    this.activeControl().markAsTouched();
    this.onBlur.emit();
  }
}
