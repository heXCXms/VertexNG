import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { Field, FormField } from '@angular/forms/signals';
import { fieldErrorMessage, shouldShowErrors } from '../shared/signal-field-control';

export interface SelectOption {
  label: string;
  value: any;
  disabled?: boolean;
  icon?: string;
  [key: string]: any;
}

@Component({
  selector: 'ui-select',
  standalone: true,
  imports: [FormField, MatFormFieldModule, MatSelectModule],
  templateUrl: './ui-select.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-select.component.scss'
})
export class UiSelectComponent {
  control = input.required<Field<any>>();
  options = input<SelectOption[] | any[]>([]);
  optionLabel = input<string>('label');
  optionValue = input<string>('value');
  optionDisabled = input<string>('disabled');
  optionGroupLabel = input<string>('label');
  optionGroupChildren = input<string>('items');
  label = input<string>('');
  placeholder = input<string>('Select...');
  disabled = input<boolean>(false);
  required = input<boolean>(false);
  floatLabel = input<boolean>(false);
  filter = input<boolean>(false);
  filterPlaceholder = input<string>('Search...');
  showClear = input<boolean>(false);
  editable = input<boolean>(false);
  hint = input<string>('');
  inputId = input<string>(`ui-select-${Math.random().toString(36).substring(7)}`);
  styleClass = input<string>('');
  virtualScroll = input<boolean>(false);
  virtualScrollItemSize = input<number>(40);
  scrollHeight = input<string>('200px');
  lazy = input<boolean>(false);
  requiredMessage = input<string>('');
  panelClass = input<string | string[]>('ui-control-select-panel');

  onBlur = output<void>();
  onFocus = output<void>();
  selectionChange = output<any>();
  lazyLoad = output<any>();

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
    this.selectionChange.emit(event.value);
  }

  onLazyLoadEvent(event: any): void {
    this.lazyLoad.emit(event);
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
