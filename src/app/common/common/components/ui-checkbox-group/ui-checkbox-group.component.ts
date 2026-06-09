import { Component, input, output, model, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { CheckboxModule } from 'primeng/checkbox';

export interface CheckboxOption {
  label: string;
  value: any;
  disabled?: boolean;
}

export type CheckboxLayout = 'horizontal' | 'vertical';

@Component({
  selector: 'ui-checkbox-group',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, CheckboxModule],
  template: `
    <div class="ui-checkbox-group-wrapper" [class.has-error]="hasError()">
      @if (label()) {
        <label class="ui-group-label">
          {{ label() }}
          @if (required()) {
            <span class="required-mark">*</span>
          }
        </label>
      }

      <div class="ui-checkbox-group" [class.horizontal]="layout() === 'horizontal'" [class.vertical]="layout() === 'vertical'">
        @for (option of options(); track option.value) {
          <div class="ui-checkbox-item">
            <p-checkbox
              [formControl]="activeControl()"
              [inputId]="inputId() + '_' + option.value"
              [name]="name()"
              [value]="option.value"
              [disabled]="option.disabled"
            />
            <label [for]="inputId() + '_' + option.value" class="ui-checkbox-label">
              {{ option.label }}
            </label>
          </div>
        }
      </div>

      @if (hint() && !hasError()) {
        <small class="ui-hint">{{ hint() }}</small>
      }
      @if (hasError()) {
        <small class="ui-error">{{ errorMessage() }}</small>
      }
    </div>
  `,
  styles: [`
    .ui-checkbox-group-wrapper {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;

      .ui-group-label {
        font-weight: 500;
        color: #1e293b;
        .required-mark { color: red; margin-left: 2px; }
      }

      .ui-checkbox-group {
        display: flex;
        gap: 1rem;

        &.horizontal {
          flex-direction: row;
          flex-wrap: wrap;
        }

        &.vertical {
          flex-direction: column;
        }

        .ui-checkbox-item {
          display: flex;
          align-items: center;
          gap: 0.5rem;

          .ui-checkbox-label {
            cursor: pointer;
            user-select: none;
          }
        }
      }

      .ui-hint { color: #64748b; font-size: 0.875rem; }
      .ui-error { color: red; font-size: 0.875rem; }
    }
  `]
})
export class UiCheckboxGroupComponent {
  protected internalControl = new FormControl<any[]>([]);

  control = input<FormControl | null>(null);
  options = input<CheckboxOption[]>([]);
  label = input<string>('');
  name = input<string>('');
  layout = input<CheckboxLayout>('vertical');
  disabled = input<boolean>(false);
  required = input<boolean>(false);
  hint = input<string>('');
  error = input<string>('');
  inputId = input<string>(`ui-checkbox-group-${Math.random().toString(36).substring(7)}`);

  valueChange = output<any[]>();

  value = model<any[]>([]);

  constructor() {
    effect(() => {
      const val = this.value();
      if (JSON.stringify(this.internalControl.value) !== JSON.stringify(val) && !this.control()) {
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
        this.value.set(val ?? []);
        this.valueChange.emit(val ?? []);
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
    if (errors['required']) return 'Please select at least one option';
    return 'Invalid selection';
  });
}
