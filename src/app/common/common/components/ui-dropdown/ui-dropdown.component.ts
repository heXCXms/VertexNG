import {
  Component,
  input,
  output,
  model,
  signal,
  forwardRef
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NG_VALUE_ACCESSOR, ControlValueAccessor } from '@angular/forms';
import { SelectModule } from 'primeng/select';
import { MultiSelectModule } from 'primeng/multiselect';
import { FloatLabelModule } from 'primeng/floatlabel';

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
  imports: [
    CommonModule,
    FormsModule,
    SelectModule,
    MultiSelectModule,
    FloatLabelModule
  ],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => UiDropdownComponent),
      multi: true
    }
  ],
  templateUrl: './ui-dropdown.component.html',
  styleUrl: './ui-dropdown.component.scss'
})
export class UiDropdownComponent implements ControlValueAccessor {
  // Signal Inputs
  options = input<DropdownOption[] | any[]>([]);
  optionLabel = input<string>('label');
  optionValue = input<string>('value');
  optionDisabled = input<string>('disabled');
  optionGroupLabel = input<string>('label');
  optionGroupChildren = input<string>('items');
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
  error = input<string>('');
  inputId = input<string>(`ui-dropdown-${Math.random().toString(36).substring(7)}`);
  styleClass = input<string>('');

  // MultiSelect specific
  showToggleAll = input<boolean>(true);
  maxSelectedLabels = input<number>(3);
  selectedItemsLabel = input<string>('{0} items selected');
  chipDisplay = input<boolean>(false);

  // Signal Outputs
  onBlur = output<void>();
  onFocus = output<void>();
  selectionChange = output<any>();

  // Model signal
  value = model<any>(null);

  // Internal signals
  private onChange = signal<(value: any) => void>(() => {});
  private onTouched = signal<() => void>(() => {});

  writeValue(val: any): void {
    this.value.set(val);
  }

  registerOnChange(fn: (value: any) => void): void {
    this.onChange.set(fn);
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched.set(fn);
  }

  setDisabledState(isDisabled: boolean): void {}

  onSelectionChange(event: any): void {
    this.onChange()(event.value);
    this.selectionChange.emit(event.value);
  }
}
