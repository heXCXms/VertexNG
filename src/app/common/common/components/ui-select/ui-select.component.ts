import { Component, input, output, model, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { DropdownModule } from 'primeng/dropdown';
import { FloatLabelModule } from 'primeng/floatlabel';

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
  imports: [CommonModule, ReactiveFormsModule, FormsModule, DropdownModule, FloatLabelModule],
  template: `
    <div class="ui-select-wrapper" [class.has-error]="hasError()">
      @if (floatLabel()) {
        <p-floatlabel [variant]="floatLabelVariant()">
          <ng-container *ngTemplateOutlet="selectInput" />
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
        <ng-container *ngTemplateOutlet="selectInput" />
      }

      <ng-template #selectInput>
        <p-dropdown
          [formControl]="activeControl()"
          [options]="options()"
          [optionLabel]="optionLabel()"
          [optionValue]="optionValue()"
          [optionDisabled]="optionDisabled()"
          [optionGroupLabel]="optionGroupLabel()"
          [optionGroupChildren]="optionGroupChildren()"
          [placeholder]="placeholder()"
          [filter]="filter()"
          [filterPlaceholder]="filterPlaceholder()"
          [showClear]="showClear()"
          [editable]="editable()"
          [inputId]="inputId()"
          [styleClass]="styleClass()"
          [virtualScroll]="virtualScroll()"
          [virtualScrollItemSize]="virtualScrollItemSize()"
          [scrollHeight]="scrollHeight()"
          [lazy]="lazy()"
          appendTo="body"
          (onBlur)="handleBlur()"
          (onFocus)="onFocus.emit()"
          (onChange)="onSelectionChange($event)"
          (onLazyLoad)="onLazyLoadEvent($event)"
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
    .ui-select-wrapper {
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
        ::ng-deep .p-dropdown { border-color: red !important; }
      }

      p-dropdown { width: 100%; }
    }
  `]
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

  onSelectionChange(event: any): void {
    this.selectionChange.emit(event.value);
  }

  onLazyLoadEvent(event: any): void {
    this.lazyLoad.emit(event);
  }
}
