import { Component, input, output, model, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { ToggleSwitchModule } from 'primeng/toggleswitch';

@Component({
  selector: 'ui-toggle',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, ToggleSwitchModule],
  template: `
    <div class="ui-toggle-wrapper" [class.has-error]="hasError()">
      <p-toggleswitch
        [formControl]="activeControl()"
        [inputId]="inputId()"
      />
      @if (label()) {
        <label [for]="inputId()" class="ui-toggle-label">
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
    .ui-toggle-wrapper {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 0.75rem;

      .ui-toggle-label {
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
export class UiToggleComponent {
  protected internalControl = new FormControl<boolean>(false);

  control = input<FormControl | null>(null);
  label = input<string>('');
  disabled = input<boolean>(false);
  required = input<boolean>(false);
  hint = input<string>('');
  error = input<string>('');
  inputId = input<string>(`ui-toggle-${Math.random().toString(36).substring(7)}`);

  valueChange = output<boolean>();

  value = model<boolean>(false);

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
        this.value.set(val ?? false);
        this.valueChange.emit(val ?? false);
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
