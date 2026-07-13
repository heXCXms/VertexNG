import { UiIconComponent } from '../../data-display/ui-icon/ui-icon.component';
import { ChangeDetectionStrategy, Component, ElementRef, Injector, computed, inject, input, output, signal, viewChild } from '@angular/core';
import { ScrollingModule } from '@angular/cdk/scrolling';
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

export type { UiSelectOptionInput, UiSelectOptionValue, UiSelectViewOption } from '../shared/select-option';

export interface SelectOption extends UiSelectOption {}

export interface UiSelectLazyLoadEvent {
  query: string;
  optionCount: number;
}

interface UiSelectViewGroup {
  label: string;
  options: UiSelectViewOption[];
  trackId: string;
}

interface UiSelectRenderView {
  clearButtonAriaLabel: string;
  control: Field<unknown>;
  emptyMessage: string;
  errorId: string | null;
  errorMessage: string;
  filter: boolean;
  filterPlaceholder: string;
  filterValue: string;
  floatLabel: 'always' | 'auto';
  groups: UiSelectViewGroup[];
  hasSelection: boolean;
  hasVisibleOptions: boolean;
  hint: string;
  hintId: string | null;
  id: string;
  isDisabled: boolean;
  label: string;
  panelClass: string | string[];
  placeholder: string;
  selectedOption: UiSelectViewOption | null;
  showClear: boolean;
  showErrors: boolean;
  styleClass: string;
  useVirtualScroll: boolean;
  virtualPanelHeight: number;
  virtualScrollItemSize: number;
  virtualOptions: UiSelectViewOption[];
}

@Component({
  selector: 'ui-select',
  standalone: true,
  imports: [UiIconComponent, FormField, MatButtonModule, MatFormFieldModule, MatSelectModule, ScrollingModule, UiMaterialSelectErrorStateDirective],
  templateUrl: './ui-select.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-select.component.scss'
})
export class UiSelectComponent {
  private readonly injector = inject(Injector);
  private readonly filterQuery = signal('');
  private readonly fallbackInputId = createUiId('ui-select');
  private readonly filterInput = viewChild<ElementRef<HTMLInputElement>>('filterInput');
  private readonly matSelect = viewChild<MatSelect>('selectControl');

  control = input.required<Field<unknown>>();
  options = input<readonly UiSelectOptionInput[]>([]);
  optionLabel = input<string>('label');
  optionValue = input<string>('value');
  optionDisabled = input<string>('disabled');
  optionDescription = input<string>('description');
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
  inputId = input<string>('');
  styleClass = input<string>('');
  virtualScroll = input<boolean>(false);
  virtualScrollItemSize = input<number>(40);
  scrollHeight = input<string>('200px');
  lazy = input<boolean>(false);
  requiredMessage = input<string>('');
  emptyMessage = input<string>('No options available');
  panelClass = input<string | string[]>('ui-control-select-panel');

  onBlur = output<void>();
  onFocus = output<void>();
  selectionChange = output<unknown>();
  clear = output<void>();
  lazyLoad = output<UiSelectLazyLoadEvent>();

  protected readonly field = computed(() => this.control()());
  protected readonly resolvedInputId = computed(() => this.inputId() || this.fallbackInputId);
  protected readonly optionGroups = computed(() => this.options().map((option, index) => this.toViewGroup(option, index)));
  protected readonly viewOptions = computed(() => this.optionGroups().flatMap(group => group.options));
  protected readonly filteredOptionGroups = computed(() => {
    const query = this.filterQuery().trim().toLowerCase();
    if (!this.filter() || !query) {
      return this.optionGroups();
    }

    return this.optionGroups()
      .map(group => ({
        ...group,
        options: group.options.filter(option => optionMatchesQuery(option, query))
      }))
      .filter(group => group.options.length > 0);
  });
  protected readonly selectedOption = computed(() => {
    const value = this.field().value();
    return this.viewOptions().find(option => valuesEqual(option.value, value)) ?? null;
  });
  protected readonly hasSelection = computed(() => hasSelectValue(this.field().value()));
  protected readonly hasVisibleOptions = computed(() => this.filteredOptionGroups().some(group => group.options.length > 0));
  protected readonly canVirtualizeOptions = computed(() => {
    const groups = this.filteredOptionGroups();
    return this.virtualScroll() && groups.length === 1 && !groups[0]?.label && groups[0].options.length > 0;
  });
  protected readonly virtualOptions = computed(() => this.canVirtualizeOptions() ? this.filteredOptionGroups()[0]?.options ?? [] : []);
  protected readonly safeVirtualScrollItemSize = computed(() => Math.max(32, Number(this.virtualScrollItemSize()) || 40));
  protected readonly virtualPanelHeight = computed(() => {
    const itemSize = this.safeVirtualScrollItemSize();
    const visibleRows = Math.min(6, Math.max(1, this.virtualOptions().length));
    return itemSize * visibleRows;
  });
  protected readonly filterValue = computed(() => this.filterQuery());
  protected readonly isDisabled = computed(() => this.field().disabled() || this.disabled());
  protected readonly showErrors = computed(() => shouldShowErrors(this.field()));
  protected readonly errorMessage = computed(() => fieldErrorMessage(this.field(), {
    requiredMessage: this.requiredMessage()
  }));
  protected readonly hintId = computed(() => this.hint() ? `${this.resolvedInputId()}-hint` : null);
  protected readonly errorId = computed(() => this.showErrors() ? `${this.resolvedInputId()}-error` : null);
  protected readonly clearButtonAriaLabel = computed(() => this.label() ? `Clear ${this.label()}` : 'Clear selected option');
  protected readonly selectView = computed<UiSelectRenderView>(() => ({
    clearButtonAriaLabel: this.clearButtonAriaLabel(),
    control: this.control(),
    emptyMessage: this.emptyMessage(),
    errorId: this.errorId(),
    errorMessage: this.errorMessage(),
    filter: this.filter(),
    filterPlaceholder: this.filterPlaceholder(),
    filterValue: this.filterValue(),
    floatLabel: this.label() || this.floatLabel() ? 'always' : 'auto',
    groups: this.filteredOptionGroups(),
    hasSelection: this.hasSelection(),
    hasVisibleOptions: this.hasVisibleOptions(),
    hint: this.hint(),
    hintId: this.hintId(),
    id: this.resolvedInputId(),
    isDisabled: this.isDisabled(),
    label: this.label(),
    panelClass: this.panelClass(),
    placeholder: this.placeholder(),
    selectedOption: this.selectedOption(),
    showClear: this.showClear(),
    showErrors: this.showErrors(),
    styleClass: this.styleClass(),
    useVirtualScroll: this.canVirtualizeOptions(),
    virtualPanelHeight: this.virtualPanelHeight(),
    virtualScrollItemSize: this.safeVirtualScrollItemSize(),
    virtualOptions: this.virtualOptions()
  }));

  protected readonly trackByViewOption = (_: number, option: UiSelectViewOption): string => option.trackId;

  handleBlur(): void {
    this.field().markAsTouched();
    this.onBlur.emit();
  }

  handleOpenedChange(opened: boolean): void {
    if (opened) {
      this.onFocus.emit();
      focusSelectFilterInput(() => this.filterInput(), this.filter(), this.injector);
      if (this.lazy()) {
        this.lazyLoad.emit({ query: this.filterQuery(), optionCount: this.options().length });
      }
      return;
    }

    this.filterQuery.set('');
  }

  handleFilterInput(event: Event): void {
    const query = uiInputValue(event);
    this.filterQuery.set(query);
    if (this.lazy()) {
      this.lazyLoad.emit({ query, optionCount: this.options().length });
    }
  }

  handleFilterKeydown(event: KeyboardEvent): void {
    handleSelectFilterKeydown(event, this.matSelect());
  }

  onSelectionChange(event: MatSelectChange): void {
    this.selectionChange.emit(event.value);
  }

  clearSelection(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.field().value.set(null);
    this.field().markAsDirty();
    this.selectionChange.emit(null);
    this.clear.emit();
  }

  consumeClearClick(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
  }

  private toViewGroup(option: UiSelectOptionInput, index: number): UiSelectViewGroup {
    if (this.isOptionGroup(option)) {
      const children = option[this.optionGroupChildren()] as readonly UiSelectOptionInput[];
      const label = this.optionGroupLabelFor(option, index);

      return {
        label,
        options: children.map((child, childIndex) => this.toViewOption(child, childIndex, `${index}-${childIndex}`)),
        trackId: `${index}:group:${label}`
      };
    }

    return {
      label: '',
      options: [this.toViewOption(option, index, String(index))],
      trackId: `${index}:option`
    };
  }

  private toViewOption(option: UiSelectOptionInput, index: number, trackPrefix: string): UiSelectViewOption {
    const viewOption = normalizeSelectOption(option, index, {
      label: this.optionLabel(),
      value: this.optionValue(),
      disabled: this.optionDisabled(),
      description: this.optionDescription()
    });

    return {
      ...viewOption,
      trackId: `${trackPrefix}:${viewOption.trackId}`
    };
  }

  private isOptionGroup(option: UiSelectOptionInput): option is Record<string, unknown> {
    return option != null && typeof option === 'object' && !Array.isArray(option) && Array.isArray(option[this.optionGroupChildren()]);
  }

  private optionGroupLabelFor(option: Record<string, unknown>, index: number): string {
    const label = option[this.optionGroupLabel()];
    return label == null || typeof label === 'object' ? `Group ${index + 1}` : String(label);
  }
}
