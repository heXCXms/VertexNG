import { UiIconComponent } from '../../data-display/ui-icon/ui-icon.component';
import { ChangeDetectionStrategy, Component, ElementRef, Injector, computed, inject, input, output, signal, viewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelect, MatSelectChange, MatSelectModule } from '@angular/material/select';
import { Field, FormField } from '@angular/forms/signals';
import { createUiId } from '@vertexng/design-system-types';
import { fieldErrorMessage, shouldShowErrors } from '../shared/signal-field-control';
import { UiMaterialSelectErrorStateDirective } from '../shared/material-select-error-state';
import {
  hasSelectValue,
  normalizeSelectOption,
  optionMatchesQuery,
  valuesEqual
} from '../shared/select-option';
import { focusSelectFilterInput, handleSelectFilterKeydown } from '../shared/select-filter-focus';
import { uiInputValue } from '../../shared/dom-event-value';
import type {
  UiSelectOption,
  UiSelectOptionInput,
  UiSelectViewOption
} from '../shared/select-option';

export interface DropdownOption extends UiSelectOption {}

interface UiDropdownRenderView {
  chipDisplay: boolean;
  clearButtonAriaLabel: string;
  control: Field<unknown>;
  emptyMessage: string;
  errorId: string | null;
  errorMessage: string;
  filter: boolean;
  filterPlaceholder: string;
  filterValue: string;
  floatLabel: 'always' | 'auto';
  hasSelection: boolean;
  hasVisibleOptions: boolean;
  hint: string;
  hintId: string | null;
  id: string;
  isDisabled: boolean;
  label: string;
  multiple: boolean;
  options: UiSelectViewOption[];
  panelClass: string | string[];
  placeholder: string;
  selectedOption: UiSelectViewOption | null;
  selectedOptions: UiSelectViewOption[];
  selectedSummary: string;
  showClear: boolean;
  styleClass: string;
  showErrors: boolean;
}

@Component({
  selector: 'ui-dropdown',
  standalone: true,
  imports: [UiIconComponent, FormField, MatButtonModule, MatFormFieldModule, MatSelectModule, UiMaterialSelectErrorStateDirective],
  templateUrl: './ui-dropdown.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-dropdown.component.scss'
})
export class UiDropdownComponent {
  private readonly injector = inject(Injector);
  private readonly filterQuery = signal('');
  private readonly selectionSnapshot = signal<unknown[]>([]);
  private readonly fallbackInputId = createUiId('ui-dropdown');
  private readonly filterInput = viewChild<ElementRef<HTMLInputElement>>('filterInput');
  private readonly matSelect = viewChild<MatSelect>('selectControl');

  control = input.required<Field<unknown>>();
  options = input<readonly (DropdownOption | UiSelectOptionInput)[]>([]);
  optionLabel = input<string>('label');
  optionValue = input<string>('value');
  optionDisabled = input<string>('disabled');
  optionDescription = input<string>('description');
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
  inputId = input<string>('');
  styleClass = input<string>('');
  showToggleAll = input<boolean>(true);
  maxSelectedLabels = input<number>(3);
  selectedItemsLabel = input<string>('{0} items selected');
  chipDisplay = input<boolean>(false);
  requiredMessage = input<string>('');
  emptyMessage = input<string>('No options available');
  panelClass = input<string | string[]>('ui-control-select-panel');

  onBlur = output<void>();
  onFocus = output<void>();
  selectionChange = output<unknown>();
  clear = output<void>();

  protected readonly field = computed(() => this.control()());
  protected readonly resolvedInputId = computed(() => this.inputId() || this.fallbackInputId);
  protected readonly viewOptions = computed(() => this.options().map((option, index) => this.toViewOption(option, index)));
  protected readonly filteredOptions = computed(() => {
    const query = this.filterQuery().trim().toLowerCase();
    if (!this.filter() || !query) {
      return this.viewOptions();
    }

    return this.viewOptions().filter(option => optionMatchesQuery(option, query));
  });
  protected readonly selectedOptions = computed(() => {
    const value = this.field().value();
    if (Array.isArray(value)) {
      return this.viewOptions().filter(option => value.some(selectedValue => valuesEqual(option.value, selectedValue)));
    }

    const selected = this.viewOptions().find(option => valuesEqual(option.value, value));
    return selected ? [selected] : [];
  });
  protected readonly selectedOption = computed(() => this.selectedOptions()[0] ?? null);
  protected readonly hasSelection = computed(() => hasSelectValue(this.field().value()));
  protected readonly hasVisibleOptions = computed(() => this.filteredOptions().length > 0);
  protected readonly filterValue = computed(() => this.filterQuery());
  protected readonly selectedSummary = computed(() => {
    const selected = this.selectedOptions();
    if (!selected.length) {
      return '';
    }

    if (selected.length > this.maxSelectedLabels()) {
      return this.selectedItemsLabel().replace('{0}', String(selected.length));
    }

    return selected.map(option => option.label).join(', ');
  });
  protected readonly isDisabled = computed(() => this.field().disabled() || this.disabled());
  protected readonly showErrors = computed(() => shouldShowErrors(this.field()));
  protected readonly errorMessage = computed(() => fieldErrorMessage(this.field(), {
    requiredMessage: this.requiredMessage()
  }));
  protected readonly hintId = computed(() => this.hint() ? `${this.resolvedInputId()}-hint` : null);
  protected readonly errorId = computed(() => this.showErrors() ? `${this.resolvedInputId()}-error` : null);
  protected readonly clearButtonAriaLabel = computed(() => this.label() ? `Clear ${this.label()}` : 'Clear selected option');
  protected readonly dropdownView = computed<UiDropdownRenderView>(() => ({
    chipDisplay: this.chipDisplay(),
    clearButtonAriaLabel: this.clearButtonAriaLabel(),
    control: this.control(),
    emptyMessage: this.emptyMessage(),
    errorId: this.errorId(),
    errorMessage: this.errorMessage(),
    filter: this.filter(),
    filterPlaceholder: this.filterPlaceholder(),
    filterValue: this.filterValue(),
    floatLabel: this.label() || this.floatLabel() ? 'always' : 'auto',
    hasSelection: this.hasSelection(),
    hasVisibleOptions: this.hasVisibleOptions(),
    hint: this.hint(),
    hintId: this.hintId(),
    id: this.resolvedInputId(),
    isDisabled: this.isDisabled(),
    label: this.label(),
    multiple: this.multiple(),
    options: this.filteredOptions(),
    panelClass: this.panelClass(),
    placeholder: this.placeholder(),
    selectedOption: this.selectedOption(),
    selectedOptions: this.selectedOptions(),
    selectedSummary: this.selectedSummary(),
    showClear: this.showClear(),
    showErrors: this.showErrors(),
    styleClass: this.styleClass()
  }));

  onSelectionChange(event: MatSelectChange): void {
    if (!this.multiple()) {
      this.selectionChange.emit(event.value);
      return;
    }

    const nextValue = this.resolveMultipleSelection(event.value);
    this.field().value.set(nextValue);
    this.field().markAsDirty();
    this.selectionSnapshot.set(nextValue);
    this.selectionChange.emit(nextValue);
  }

  handleOpenedChange(opened: boolean): void {
    if (opened) {
      this.onFocus.emit();
      if (this.multiple()) {
        this.selectionSnapshot.set(this.currentMultipleValue());
      }
      focusSelectFilterInput(() => this.filterInput(), this.filter(), this.injector);
      return;
    }

    this.filterQuery.set('');
  }

  handleFilterInput(event: Event): void {
    this.filterQuery.set(uiInputValue(event));
  }

  handleFilterKeydown(event: KeyboardEvent): void {
    handleSelectFilterKeydown(event, this.matSelect());
  }

  handleBlur(): void {
    this.field().markAsTouched();
    this.onBlur.emit();
  }

  clearSelection(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    const value = this.multiple() ? [] : null;
    this.field().value.set(value);
    this.field().markAsDirty();
    if (this.multiple()) {
      this.selectionSnapshot.set([]);
    }
    this.selectionChange.emit(value);
    this.clear.emit();
  }

  consumeClearClick(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
  }

  private resolveMultipleSelection(value: unknown): unknown[] {
    const visibleValues = this.filteredOptions().map(option => option.value);
    const visibleSelection = Array.isArray(value) ? value : hasSelectValue(value) ? [value] : [];
    const hiddenSelection = this.selectionSnapshot().filter(
      selectedValue => !visibleValues.some(visibleValue => valuesEqual(visibleValue, selectedValue))
    );

    return this.uniqueValues([...hiddenSelection, ...visibleSelection]);
  }

  private currentMultipleValue(): unknown[] {
    const value = this.field().value();
    return Array.isArray(value) ? value : [];
  }

  private uniqueValues(values: unknown[]): unknown[] {
    const nextValues: unknown[] = [];

    for (const value of values) {
      if (!nextValues.some(selectedValue => selectedValue === value)) {
        nextValues.push(value);
      }
    }

    return nextValues;
  }

  private toViewOption(option: DropdownOption | UiSelectOptionInput, index: number): UiSelectViewOption {
    return normalizeSelectOption(option, index, {
      label: this.optionLabel(),
      value: this.optionValue(),
      disabled: this.optionDisabled(),
      description: this.optionDescription()
    });
  }
}
