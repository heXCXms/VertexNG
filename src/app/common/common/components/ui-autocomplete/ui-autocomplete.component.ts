import { Component, input, output, model, computed, effect, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { AutoCompleteModule, AutoCompleteCompleteEvent, AutoCompleteSelectEvent } from 'primeng/autocomplete';
import { FloatLabelModule } from 'primeng/floatlabel';

@Component({
  selector: 'ui-autocomplete',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, AutoCompleteModule, FloatLabelModule],
  templateUrl: './ui-autocomplete.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-autocomplete.component.scss'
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
