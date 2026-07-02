import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatCheckboxChange, MatCheckboxModule } from '@angular/material/checkbox';
import { Field } from '@angular/forms/signals';
import { fieldErrorMessage, shouldShowErrors } from '../shared/signal-field-control';

export interface CheckboxOption {
  label: string;
  value: any;
  disabled?: boolean;
}

export type CheckboxLayout = 'horizontal' | 'vertical';

@Component({
  selector: 'ui-checkbox-group',
  standalone: true,
  imports: [MatCheckboxModule],
  templateUrl: './ui-checkbox-group.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-checkbox-group.component.scss'
})
export class UiCheckboxGroupComponent {
  control = input.required<Field<any[]>>();
  options = input<CheckboxOption[]>([]);
  label = input<string>('');
  name = input<string>('');
  layout = input<CheckboxLayout>('vertical');
  disabled = input<boolean>(false);
  required = input<boolean>(false);
  hint = input<string>('');
  inputId = input<string>(`ui-checkbox-group-${Math.random().toString(36).substring(7)}`);
  requiredMessage = input<string>('');

  protected readonly field = computed(() => this.control()());
  protected readonly selectedValues = computed<any[]>(() => {
    const value = this.field().value();
    return Array.isArray(value) ? value : [];
  });
  protected readonly isRequired = computed(() => this.field().required() || this.required());
  protected readonly isDisabled = computed(() => this.field().disabled() || this.disabled());
  protected readonly showErrors = computed(() => shouldShowErrors(this.field()));
  protected readonly errorMessage = computed(() => fieldErrorMessage(this.field(), {
    requiredMessage: this.requiredMessage()
  }));

  isChecked(option: CheckboxOption): boolean {
    return this.selectedValues().includes(option.value);
  }

  handleOptionChange(option: CheckboxOption, event: MatCheckboxChange): void {
    const values = this.selectedValues();
    const nextValue = event.checked
      ? values.includes(option.value) ? values : [...values, option.value]
      : values.filter(value => value !== option.value);

    this.field().value.set(nextValue);
    this.field().markAsDirty();
  }

  handleBlur(): void {
    this.field().markAsTouched();
  }
}
