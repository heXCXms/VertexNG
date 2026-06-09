import { Component, input, output, model, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { MultiSelectModule } from 'primeng/multiselect';
import { FloatLabelModule } from 'primeng/floatlabel';

export type FloatLabelVariant = 'in' | 'over' | 'on';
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
  imports: [CommonModule, ReactiveFormsModule, FormsModule, MultiSelectModule, FloatLabelModule],
  template: `
    <div class="ui-multi-select-wrapper" [class.has-error]="hasError()">
      @if (floatLabel()) {
        <p-floatlabel [variant]="floatLabelVariant()">
          <ng-container *ngTemplateOutlet="multiSelectInput" />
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
        <ng-container *ngTemplateOutlet="multiSelectInput" />
      }

      <ng-template #multiSelectInput>
        <p-multiSelect
          [formControl]="activeControl()"
          [options]="options()"
          [optionLabel]="optionLabel()"
          [optionValue]="optionValue()"
          [optionDisabled]="optionDisabled()"
          [optionGroupLabel]="optionGroupLabel()"
          [optionGroupChildren]="optionGroupChildren()"
          [placeholder]="placeholder()"
          [filter]="filter()"
          [filterPlaceHolder]="filterPlaceholder()"
          [showClear]="showClear()"
          [showToggleAll]="showToggleAll()"
          [maxSelectedLabels]="maxSelectedLabels()"
          [selectedItemsLabel]="selectedItemsLabel()"
          [display]="display()"
          [inputId]="inputId()"
          [styleClass]="styleClass()"
          [virtualScroll]="virtualScroll()"
          [virtualScrollItemSize]="virtualScrollItemSize()"
          [selectionLimit]="selectionLimit()"
          appendTo="body"
          (onBlur)="handleBlur()"
          (onFocus)="onFocus.emit()"
          (onChange)="onSelectionChange($event)"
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
    .ui-multi-select-wrapper {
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
        ::ng-deep .p-multiselect { border-color: red !important; }
      }

      p-multiSelect { width: 100%; }
    }
  `]
})
export class UiMultiSelectComponent {
  protected internalControl = new FormControl<any[]>([]);

  control = input<FormControl | null>(null);
  options = input<MultiSelectOption[] | any[]>([]);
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
  showToggleAll = input<boolean>(true);
  maxSelectedLabels = input<number>(3);
  selectedItemsLabel = input<string>('{0} items selected');
  display = input<DisplayMode>('comma');
  hint = input<string>('');
  error = input<string>('');
  inputId = input<string>(`ui-multiselect-${Math.random().toString(36).substring(7)}`);
  styleClass = input<string>('');
  virtualScroll = input<boolean>(false);
  virtualScrollItemSize = input<number>(38);
  selectionLimit = input<number | undefined>(undefined);

  onBlur = output<void>();
  onFocus = output<void>();
  selectionChange = output<any[]>();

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
        this.selectionChange.emit(val ?? []);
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

  onSelectionChange(event: any): void {
    this.selectionChange.emit(event.value);
  }
}
