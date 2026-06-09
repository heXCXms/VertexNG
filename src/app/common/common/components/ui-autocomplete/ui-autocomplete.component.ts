import { Component, input, output, model, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { AutoCompleteModule, AutoCompleteCompleteEvent, AutoCompleteSelectEvent } from 'primeng/autocomplete';
import { FloatLabelModule } from 'primeng/floatlabel';

@Component({
  selector: 'ui-autocomplete',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, AutoCompleteModule, FloatLabelModule],
  template: `
    <div class="ui-autocomplete-wrapper" [class.has-error]="hasError()">
      @if (floatLabel()) {
        <p-floatlabel [variant]="floatLabelVariant()">
          <ng-container *ngTemplateOutlet="autocompleteInput" />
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
        <ng-container *ngTemplateOutlet="autocompleteInput" />
      }

      <ng-template #autocompleteInput>
        <p-autoComplete
          [formControl]="activeControl()"
          [suggestions]="suggestions()"
          [optionLabel]="field()"
          [inputId]="inputId()"
          [placeholder]="placeholder()"
          [dropdown]="dropdown()"
          [multiple]="multiple()"
          [forceSelection]="forceSelection()"
          [minLength]="minLength()"
          [delay]="delay()"
          [showEmptyMessage]="showEmptyMessage()"
          [emptyMessage]="emptyMessage()"
          [completeOnFocus]="completeOnFocus()"
          [showClear]="showClear()"
          [styleClass]="styleClass()"
          [virtualScroll]="virtualScroll()"
          [virtualScrollItemSize]="virtualScrollItemSize()"
          appendTo="body"
          (completeMethod)="onSearch($event)"
          (onSelect)="onItemSelect($event)"
          (onUnselect)="onItemUnselect($event)"
          (onClear)="onClearEvent()"
          (onBlur)="handleBlur()"
          (onFocus)="onFocus.emit()"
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
    .ui-autocomplete-wrapper {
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
        ::ng-deep .p-autocomplete .p-inputtext { border-color: red !important; }
      }

      p-autoComplete { width: 100%; }
    }
  `]
})
export class UiAutocompleteComponent {
  protected internalControl = new FormControl<any>(null);

  control = input<FormControl | null>(null);
  suggestions = input<any[]>([]);
  field = input<string>('label');
  label = input<string>('');
  placeholder = input<string>('');
  disabled = input<boolean>(false);
  required = input<boolean>(false);
  floatLabel = input<boolean>(false);
  floatLabelVariant = input<FloatLabelVariant>('in');
  hint = input<string>('');
  error = input<string>('');
  inputId = input<string>(`ui-autocomplete-${Math.random().toString(36).substring(7)}`);
  styleClass = input<string>('');

  dropdown = input<boolean>(false);
  multiple = input<boolean>(false);
  forceSelection = input<boolean>(false);
  minLength = input<number>(1);
  delay = input<number>(300);
  showEmptyMessage = input<boolean>(true);
  emptyMessage = input<string>('No results found');
  completeOnFocus = input<boolean>(false);
  showClear = input<boolean>(false);
  virtualScroll = input<boolean>(false);
  virtualScrollItemSize = input<number>(38);

  onBlur = output<void>();
  onFocus = output<void>();
  search = output<string>();
  select = output<any>();
  unselect = output<any>();
  clear = output<void>();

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

  onSearch(event: AutoCompleteCompleteEvent): void {
    this.search.emit(event.query);
  }

  onItemSelect(event: AutoCompleteSelectEvent): void {
    this.select.emit(event.value);
  }

  onItemUnselect(event: any): void {
    this.unselect.emit(event.value);
  }

  onClearEvent(): void {
    this.clear.emit();
  }
}


export type FloatLabelVariant = 'in' | 'over' | 'on';
