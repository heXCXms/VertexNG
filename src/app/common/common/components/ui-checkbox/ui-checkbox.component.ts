import { Component, input, output, model, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { CheckboxModule } from 'primeng/checkbox';

@Component({
  selector: 'ui-checkbox',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, CheckboxModule],
  template: `
    <div class="ui-checkbox-wrapper" [class.has-error]="hasError()">
      <p-checkbox
        [formControl]="activeControl()"
        [inputId]="inputId()"
        [name]="name()"
        [value]="checkboxValue()"
        [binary]="binary()"
        [trueValue]="trueValue()"
        [falseValue]="falseValue()"
        [readonly]="readonly()"
        [styleClass]="styleClass()"
      />
      @if (label()) {
        <label [for]="inputId()" class="ui-checkbox-label">
          {{ label() }}
          @if (required()) {
            <span class="required-mark">*</span>
          }
        </label>
      }

      @if (hint() && !hasError()) {
        <small class="ui-hint">{{ hint() }}</small>
      }
      @if (hasError()) {
        <small class="ui-error">{{ errorMessage() }}</small>
      }
    </div>
  `,
  styles: [`
    .ui-checkbox-wrapper {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.5rem;

      .ui-checkbox-label {
        cursor: pointer;
        user-select: none;
        .required-mark { color: red; margin-left: 2px; }
      }

      .ui-hint {
        width: 100%;
        color: #64748b;
        font-size: 0.875rem;
      }
      .ui-error {
        width: 100%;
        color: red;
        font-size: 0.875rem;
      }
    }
  `]
})
export class UiCheckboxComponent {
  protected internalControl = new FormControl<any>(false);

  control = input<FormControl | null>(null);
  label = input<string>('');
  name = input<string>('');
  checkboxValue = input<any>(null);
  binary = input<boolean>(true);
  trueValue = input<any>(true);
  falseValue = input<any>(false);
  disabled = input<boolean>(false);
  readonly = input<boolean>(false);
  required = input<boolean>(false);
  hint = input<string>('');
  error = input<string>('');
  inputId = input<string>(`ui-checkbox-${Math.random().toString(36).substring(7)}`);
  styleClass = input<string>('');

  valueChange = output<any>();

  value = model<any>(false);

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
        this.value.set(val);
        this.valueChange.emit(val);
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
    return 'Invalid value';
  });
}
