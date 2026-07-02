import { Component, computed, input, output } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { Field, FormField } from '@angular/forms/signals';
import { fieldErrorMessage, shouldShowErrors } from '../shared/signal-field-control';

export interface DropdownOption {
  label: string;
  value: any;
  disabled?: boolean;
  icon?: string;
  [key: string]: any;
}

@Component({
  selector: 'ui-dropdown',
  standalone: true,
  imports: [FormField, MatFormFieldModule, MatSelectModule],
  templateUrl: './ui-dropdown.component.html',
  styleUrl: './ui-dropdown.component.scss'
})
export class UiDropdownComponent {
  control = input.required<Field<any>>();
  options = input<DropdownOption[] | any[]>([]);
  optionLabel = input<string>('label');
  optionValue = input<string>('value');
  optionDisabled = input<string>('disabled');
  label = input<string>('');
  placeholder = input<string>('Select...');
  disabled = input<boolean>(false);
  required = input<boolean>(false);
  multiple = input<boolean>(false);
  filter = input<boolean>(false);
  filterPlaceholder = input<string>('Search...');
  showClear = input<boolean>(false);
  editable = input<boolean>(false);
  floatLabel = input<boolean>(false);
  hint = input<string>('');
  inputId = input<string>(`ui-dropdown-${Math.random().toString(36).substring(7)}`);
  styleClass = input<string>('');
  showToggleAll = input<boolean>(true);
  maxSelectedLabels = input<number>(3);
  selectedItemsLabel = input<string>('{0} items selected');
  chipDisplay = input<boolean>(false);
  requiredMessage = input<string>('');
  panelClass = input<string | string[]>('ui-control-select-panel');

  onBlur = output<void>();
  onFocus = output<void>();
  selectionChange = output<any>();

  protected readonly field = computed(() => this.control()());
  protected readonly isRequired = computed(() => this.field().required() || this.required());
  protected readonly isDisabled = computed(() => this.field().disabled() || this.disabled());
  protected readonly showErrors = computed(() => shouldShowErrors(this.field()));
  protected readonly errorMessage = computed(() => fieldErrorMessage(this.field(), {
    requiredMessage: this.requiredMessage()
  }));

  onSelectionChange(event: MatSelectChange): void {
    this.selectionChange.emit(event.value);
  }

  handleBlur(): void {
    this.field().markAsTouched();
    this.onBlur.emit();
  }

  getOptionLabel(option: any): string {
    return String(option?.[this.optionLabel()] ?? option ?? '');
  }

  getOptionValue(option: any): any {
    return option?.[this.optionValue()] ?? option;
  }

  isOptionDisabled(option: any): boolean {
    return Boolean(option?.[this.optionDisabled()]);
  }
}
