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
  normalizeSelectOption,
  optionMatchesQuery,
  valuesEqual
} from '../shared/select-option';
import { focusSelectFilterInput, handleSelectFilterKeydown } from '../shared/select-filter-focus';
import { uiInputValue } from '../../shared/dom-event-value';
import type {
  UiSelectOption,
  UiSelectOptionInput,
  UiSelectOptionValue,
  UiSelectViewOption
} from '../shared/select-option';

export type DisplayMode = 'comma' | 'chip';

export interface MultiSelectOption extends UiSelectOption {}

interface UiMultiSelectViewOption extends UiSelectViewOption {
  selected: boolean;
}

interface UiMultiSelectRenderView {
  allVisibleSelected: boolean;
  clearButtonAriaLabel: string;
  control: Field<unknown[]>;
  display: DisplayMode;
  emptyMessage: string;
  errorId: string | null;
  errorMessage: string;
  filter: boolean;
  filterPlaceholder: string;
  filterValue: string;
  floatLabel: 'always' | 'auto';
  hasSelectedValues: boolean;
  hasVisibleOptions: boolean;
  hint: string;
  hintId: string | null;
  id: string;
  isDisabled: boolean;
  label: string;
  options: UiMultiSelectViewOption[];
  panelClass: string | string[];
  placeholder: string;
  selectedOptions: UiMultiSelectViewOption[];
  selectedSummary: string;
  selectionStatus: string;
  showClear: boolean;
  showErrors: boolean;
  showToggleAllHeader: boolean;
  styleClass: string;
  toggleVisibleLabel: string;
}

@Component({
  selector: 'ui-multi-select',
  standalone: true,
  imports: [UiIconComponent, FormField, MatButtonModule, MatFormFieldModule, MatSelectModule, UiMaterialSelectErrorStateDirective],
  templateUrl: './ui-multi-select.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-multi-select.component.scss'
})
export class UiMultiSelectComponent {
  private readonly injector = inject(Injector);
  private readonly filterQuery = signal('');
  private readonly selectionSnapshot = signal<unknown[]>([]);
  private readonly fallbackInputId = createUiId('ui-multi-select');
  private readonly filterInput = viewChild<ElementRef<HTMLInputElement>>('filterInput');
  private readonly matSelect = viewChild<MatSelect>('selectControl');

  control = input.required<Field<unknown[]>>();
  options = input<readonly (MultiSelectOption | UiSelectOptionInput)[]>([]);
  optionLabel = input<string>('label');
  optionValue = input<string>('value');
  optionDisabled = input<string>('disabled');
  optionDescription = input<string>('description');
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
  inputId = input<string>('');
  styleClass = input<string>('');
  virtualScroll = input<boolean>(false);
  virtualScrollItemSize = input<number>(38);
  selectionLimit = input<number | undefined>(undefined);
  requiredMessage = input<string>('');
  emptyMessage = input<string>('No options available');
  panelClass = input<string | string[]>('ui-control-select-panel ui-control-select-panel--multiple');

  onBlur = output<void>();
  onFocus = output<void>();
  selectionChange = output<unknown[]>();
  clear = output<void>();

  protected readonly field = computed(() => this.control()());
  protected readonly resolvedInputId = computed(() => this.inputId() || this.fallbackInputId);
  protected readonly selectedValues = computed(() => {
    const value = this.field().value();
    return Array.isArray(value) ? value : [];
  });
  protected readonly viewOptions = computed(() => this.options().map((option, index) => this.toViewOption(option, index)));
  protected readonly filteredOptions = computed(() => {
    const query = this.filterQuery().trim().toLowerCase();
    if (!this.filter() || !query) {
      return this.viewOptions();
    }

    return this.viewOptions().filter(option => optionMatchesQuery(option, query));
  });
  protected readonly selectedOptions = computed(() => this.viewOptions().filter(option => option.selected));
  protected readonly filterValue = computed(() => this.filterQuery());
  protected readonly hasVisibleOptions = computed(() => this.filteredOptions().length > 0);
  protected readonly toggleableVisibleOptions = computed(() => this.filteredOptions().filter(option => !option.disabled || option.selected));
  protected readonly selectedVisibleOptions = computed(() => this.filteredOptions().filter(option => option.selected));
  protected readonly showToggleAllHeader = computed(() => this.showToggleAll() && this.toggleableVisibleOptions().length > 0);
  protected readonly allVisibleSelected = computed(() => {
    const visible = this.toggleableVisibleOptions();
    return visible.length > 0 && visible.every(option => option.selected);
  });
  protected readonly selectionStatus = computed(() => {
    const selectedCount = this.selectedVisibleOptions().length;
    const visibleCount = this.filteredOptions().length;
    const limit = this.selectionLimit();
    const limitCopy = limit != null ? ` - Max ${limit}` : '';

    return `${selectedCount}/${visibleCount} visible selected${limitCopy}`;
  });
  protected readonly toggleVisibleLabel = computed(() => this.allVisibleSelected() ? 'Clear visible' : 'Select visible');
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
  protected readonly clearButtonAriaLabel = computed(() => this.label() ? `Clear ${this.label()}` : 'Clear selected options');
  protected readonly multiSelectView = computed<UiMultiSelectRenderView>(() => ({
    allVisibleSelected: this.allVisibleSelected(),
    clearButtonAriaLabel: this.clearButtonAriaLabel(),
    control: this.control(),
    display: this.display(),
    emptyMessage: this.emptyMessage(),
    errorId: this.errorId(),
    errorMessage: this.errorMessage(),
    filter: this.filter(),
    filterPlaceholder: this.filterPlaceholder(),
    filterValue: this.filterValue(),
    floatLabel: this.label() || this.floatLabel() ? 'always' : 'auto',
    hasSelectedValues: this.selectedValues().length > 0,
    hasVisibleOptions: this.hasVisibleOptions(),
    hint: this.hint(),
    hintId: this.hintId(),
    id: this.resolvedInputId(),
    isDisabled: this.isDisabled(),
    label: this.label(),
    options: this.filteredOptions(),
    panelClass: this.panelClass(),
    placeholder: this.placeholder(),
    selectedOptions: this.selectedOptions(),
    selectedSummary: this.selectedSummary(),
    selectionStatus: this.selectionStatus(),
    showClear: this.showClear(),
    showErrors: this.showErrors(),
    showToggleAllHeader: this.showToggleAllHeader(),
    styleClass: this.styleClass(),
    toggleVisibleLabel: this.toggleVisibleLabel()
  }));

  handleBlur(): void {
    this.field().markAsTouched();
    this.onBlur.emit();
  }

  handleOpenedChange(opened: boolean): void {
    if (opened) {
      this.onFocus.emit();
      this.selectionSnapshot.set(this.selectedValues());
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

  onSelectionChange(event: MatSelectChange): void {
    const nextValue = this.resolveMultipleSelection(event.value);
    this.field().value.set(nextValue);
    this.field().markAsDirty();
    this.selectionSnapshot.set(nextValue);
    this.selectionChange.emit(nextValue);
  }

  clearSelection(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.field().value.set([]);
    this.field().markAsDirty();
    this.selectionSnapshot.set([]);
    this.selectionChange.emit([]);
    this.clear.emit();
  }

  consumeClearClick(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
  }

  toggleVisibleSelection(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();

    const visible = this.toggleableVisibleOptions();
    if (!visible.length) {
      return;
    }

    const currentValues = this.selectedValues();
    const visibleValues = visible.map(option => option.value);
    const nextValues = this.allVisibleSelected()
      ? currentValues.filter(value => !visibleValues.some(visibleValue => valuesEqual(visibleValue, value)))
      : this.addVisibleValues(currentValues, visibleValues);

    this.field().value.set(nextValues);
    this.field().markAsDirty();
    this.selectionSnapshot.set(nextValues);
    this.selectionChange.emit(nextValues);
  }

  protected isSelectionLimited(option: UiMultiSelectViewOption): boolean {
    const limit = this.selectionLimit();
    return limit != null && !option.selected && this.selectedValues().length >= limit;
  }

  private addVisibleValues(currentValues: unknown[], visibleValues: UiSelectOptionValue[]): unknown[] {
    const nextValues = [...currentValues];
    const limit = this.selectionLimit();

    for (const value of visibleValues) {
      if (nextValues.some(selectedValue => valuesEqual(value, selectedValue))) {
        continue;
      }

      if (limit != null && nextValues.length >= limit) {
        break;
      }

      nextValues.push(value);
    }

    return nextValues;
  }

  private resolveMultipleSelection(value: unknown): unknown[] {
    const visibleValues = this.filteredOptions().map(option => option.value);
    const visibleSelection = Array.isArray(value) ? value : [];
    const hiddenSelection = this.selectionSnapshot().filter(
      selectedValue => !visibleValues.some(visibleValue => valuesEqual(visibleValue, selectedValue))
    );

    return this.uniqueValues([...hiddenSelection, ...visibleSelection]);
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

  private toViewOption(option: MultiSelectOption | UiSelectOptionInput, index: number): UiMultiSelectViewOption {
    const normalized = normalizeSelectOption(option, index, {
      label: this.optionLabel(),
      value: this.optionValue(),
      disabled: this.optionDisabled(),
      description: this.optionDescription()
    });
    const selected = this.selectedValues().some(selectedValue => valuesEqual(normalized.value, selectedValue));

    return {
      ...normalized,
      selected,
      disabled: normalized.disabled || this.isSelectionLimited({ ...normalized, selected })
    };
  }
}
