import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { Field, FormField } from '@angular/forms/signals';
import { fieldErrorMessage, shouldShowErrors } from '../shared/signal-field-control';

export type DisplayMode = 'comma' | 'chip';

export interface MultiSelectOption {
  label: string;
  value: any;
  disabled?: boolean;
  icon?: string;
  [key: string]: any;
}

@Component({
  selector: 'ui-multi-select',
  standalone: true,
  imports: [FormField, MatFormFieldModule, MatSelectModule],
  templateUrl: './ui-multi-select.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-multi-select.component.scss'
})
export class UiMultiSelectComponent {
  control = input.required<Field<any[]>>();
  options = input<MultiSelectOption[] | any[]>([]);
  optionLabel = input<string>('label');
  optionValue = input<string>('value');
  optionDisabled = input<string>('disabled');
  label = input<string>('');
  placeholder = input<string>('Select...');
  disabled = input<boolean>(false);
  required = input<boolean>(false);
  floatLabel = input<boolean>(false);
  filter = input<boolean>(false);
  filterPlaceholder = input<string>('Search...');
  showClear = input<boolean>(false);
  showToggleAll = input<boolean>(true);
  maxSelectedLabels = input<number>(3);
  selectedItemsLabel = input<string>('{0} items selected');
  display = input<DisplayMode>('comma');
  hint = input<string>('');
  inputId = input<string>(`ui-multiselect-${Math.random().toString(36).substring(7)}`);
  styleClass = input<string>('');
  virtualScroll = input<boolean>(false);
  virtualScrollItemSize = input<number>(38);
  selectionLimit = input<number | undefined>(undefined);
  requiredMessage = input<string>('');
  panelClass = input<string | string[]>('ui-control-select-panel ui-control-select-panel--multiple');

  onBlur = output<void>();
  onFocus = output<void>();
  selectionChange = output<any[]>();

  protected readonly field = computed(() => this.control()());
  protected readonly isRequired = computed(() => this.field().required() || this.required());
  protected readonly isDisabled = computed(() => this.field().disabled() || this.disabled());
  protected readonly showErrors = computed(() => shouldShowErrors(this.field()));
  protected readonly errorMessage = computed(() => fieldErrorMessage(this.field(), {
    requiredMessage: this.requiredMessage()
  }));

  handleBlur(): void {
    this.field().markAsTouched();
    this.onBlur.emit();
  }

  onSelectionChange(event: MatSelectChange): void {
    this.selectionChange.emit(event.value ?? []);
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
