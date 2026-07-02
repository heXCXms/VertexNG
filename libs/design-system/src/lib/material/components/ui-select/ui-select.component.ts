import { Component, input, output, model, computed, effect, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';

export type FloatLabelVariant = 'in' | 'over' | 'on';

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
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatSelectModule],
  templateUrl: './ui-select.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-select.component.scss'
})
export class UiSelectComponent {
  protected internalControl = new FormControl<any>(null);

  control = input<FormControl | null>(null);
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
  floatLabelVariant = input<FloatLabelVariant>('in');
  filter = input<boolean>(false);
  filterPlaceholder = input<string>('Search...');
  showClear = input<boolean>(false);
  editable = input<boolean>(false);
  hint = input<string>('');
  error = input<string>('');
  inputId = input<string>(`ui-select-${Math.random().toString(36).substring(7)}`);
  styleClass = input<string>('');

  // Virtual Scroll - FIXED
  virtualScroll = input<boolean>(false);
  virtualScrollItemSize = input<number>(40); // Increased default
  scrollHeight = input<string>('200px'); // Required for virtual scroll
  lazy = input<boolean>(false);

  onBlur = output<void>();
  onFocus = output<void>();
  selectionChange = output<any>();
  lazyLoad = output<any>();

  value = model<any>(null);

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
        this.selectionChange.emit(val);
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
    return 'Invalid selection';
  });

  handleBlur(): void {
    this.activeControl().markAsTouched();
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
