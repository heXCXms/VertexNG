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
import { DropdownModule } from 'primeng/dropdown';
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
    DropdownModule,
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
  template: `
    <div class="ui-dropdown-wrapper" [class.has-error]="error()">
      @if (floatLabel()) {
        <p-floatlabel>
          <ng-container *ngTemplateOutlet="dropdownTemplate" />
          <label [for]="inputId()">{{ label() }}</label>
        </p-floatlabel>
      } @else {
        @if (label()) {
          <label [for]="inputId()" class="ui-dropdown-label">
            {{ label() }}
            @if (required()) {
              <span class="required-mark">*</span>
            }
          </label>
        }
        <ng-container *ngTemplateOutlet="dropdownTemplate" />
      }

      <ng-template #dropdownTemplate>
        @if (multiple()) {
          <p-multiSelect
            [(ngModel)]="value"
            [options]="options()"
            [optionLabel]="optionLabel()"
            [optionValue]="optionValue()"
            [optionDisabled]="optionDisabled()"
            [optionGroupLabel]="optionGroupLabel()"
            [optionGroupChildren]="optionGroupChildren()"
            [placeholder]="placeholder()"
            [disabled]="disabled()"
            [filter]="filter()"
            [filterPlaceHolder]="filterPlaceholder()"
            [showClear]="showClear()"
            [showToggleAll]="showToggleAll()"
            [maxSelectedLabels]="maxSelectedLabels()"
            [selectedItemsLabel]="selectedItemsLabel()"
            [display]="chipDisplay() ? 'chip' : 'comma'"
            [inputId]="inputId()"
            [styleClass]="styleClass()"
            (onChange)="onSelectionChange($event)"
            (onBlur)="onBlur.emit()"
            (onFocus)="onFocus.emit()"
          />
        } @else {
          <p-dropdown
            [(ngModel)]="value"
            [options]="options()"
            [optionLabel]="optionLabel()"
            [optionValue]="optionValue()"
            [optionDisabled]="optionDisabled()"
            [optionGroupLabel]="optionGroupLabel()"
            [optionGroupChildren]="optionGroupChildren()"
            [placeholder]="placeholder()"
            [disabled]="disabled()"
            [filter]="filter()"
            [filterPlaceholder]="filterPlaceholder()"
            [showClear]="showClear()"
            [editable]="editable()"
            [inputId]="inputId()"
            [styleClass]="styleClass()"
            (onChange)="onSelectionChange($event)"
            (onBlur)="onBlur.emit()"
            (onFocus)="onFocus.emit()"
          />
        }
      </ng-template>

      @if (hint() && !error()) {
        <small class="ui-dropdown-hint">{{ hint() }}</small>
      }
      @if (error()) {
        <small class="ui-dropdown-error">{{ error() }}</small>
      }
    </div>
  `,
  styles: [`
    .ui-dropdown-wrapper {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      width: 100%;

      .ui-dropdown-label {
        font-weight: 500;
        .required-mark { color: red; margin-left: 2px; }
      }

      .ui-dropdown-hint { color: #64748b; }
      .ui-dropdown-error { color: red; }

      &.has-error {
        ::ng-deep .p-dropdown, ::ng-deep .p-multiselect {
          border-color: red;
        }
      }

      p-dropdown, p-multiSelect { width: 100%; }
    }
  `]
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
