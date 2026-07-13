import { UiIconComponent } from '../../data-display/ui-icon/ui-icon.component';
import { ChangeDetectionStrategy, Component, DestroyRef, OnDestroy, computed, effect, inject, input, model, output, signal, viewChild } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ScrollingModule } from '@angular/cdk/scrolling';
import { MatAutocompleteModule, MatAutocompleteSelectedEvent, MatAutocompleteTrigger } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInput, MatInputModule } from '@angular/material/input';
import { Field, FieldState, ValidationError } from '@angular/forms/signals';
import {
  UIAutocompleteOption,
  UIAutocompleteSelection
} from '@vertexng/design-system-types';
import { createUiId } from '@vertexng/design-system-types';
import { Subscription } from 'rxjs';
import { uiDelayedValue } from '../../shared/delayed-value';
import { uiInputValue } from '../../shared/dom-event-value';
import { readOptionProperty } from '../shared/option-property';
import { fieldErrorMessage, shouldShowErrors } from '../shared/signal-field-control';

interface UiAutocompleteViewOption {
  option: UIAutocompleteOption;
  label: string;
  description: string;
  group: string;
  icon: string;
  disabled: boolean;
  removeLabel: string;
  trackId: string;
}

interface UiAutocompleteOptionGroup {
  label: string;
  options: UiAutocompleteViewOption[];
  trackId: string;
}

@Component({
  selector: 'ui-autocomplete',
  standalone: true,
  imports: [UiIconComponent, MatAutocompleteModule, MatButtonModule, MatChipsModule, MatFormFieldModule, MatInputModule, ScrollingModule],
  templateUrl: './ui-autocomplete.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-autocomplete.component.scss'
})
export class UiAutocompleteComponent implements OnDestroy {
  private readonly destroyRef = inject(DestroyRef);
  private readonly query = signal('');
  private readonly matInput = viewChild(MatInput);
  private searchSubscription: Subscription | null = null;

  readonly value = model<UIAutocompleteSelection>(null);

  control = input<Field<UIAutocompleteSelection> | null>(null);
  options = input<readonly UIAutocompleteOption[]>([]);
  optionLabel = input<string>('value');
  optionDescription = input<string>('description');
  optionGroup = input<string>('group');
  optionIcon = input<string>('icon');
  optionDisabled = input<string>('disable');
  label = input<string>('');
  placeholder = input<string>('');
  disabled = input<boolean>(false);
  readonly = input<boolean>(false);
  required = input<boolean>(false);
  invalid = input<boolean>(false);
  touched = input<boolean>(false);
  dirty = input<boolean>(false);
  errors = input<readonly ValidationError.WithOptionalFieldTree[]>([]);
  floatLabel = input<boolean>(false);
  hint = input<string>('');
  inputId = input<string>(createUiId('ui-autocomplete'));
  autocompleteClass = input<string>('');
  dropdown = input<boolean>(false);
  multiple = input<boolean>(false);
  forceSelection = input<boolean>(true);
  minQueryLength = input<number>(1);
  delay = input<number>(300);
  loading = input<boolean>(false);
  loadingMessage = input<string>('Loading suggestions');
  showEmptyMessage = input<boolean>(true);
  emptyMessage = input<string>('No results found');
  minQueryMessage = input<string>('Type at least {min} characters to search');
  ungroupedLabel = input<string>('Other');
  completeOnFocus = input<boolean>(false);
  showClear = input<boolean>(true);
  maxSelectedLabels = input<number>(3);
  selectedItemsLabel = input<string>('{0} items selected');
  virtualScroll = input<boolean>(false);
  virtualScrollItemSize = input<number>(38);
  requiredMessage = input<string>('');
  panelClass = input<string>('ui-control-autocomplete-panel');

  onBlur = output<void>();
  onFocus = output<void>();
  search = output<string>();
  select = output<UIAutocompleteOption>();
  unselect = output<UIAutocompleteOption>();
  selectionChange = output<UIAutocompleteSelection>();
  clear = output<void>();
  touch = output<void>();

  protected readonly field = computed<FieldState<UIAutocompleteSelection> | null>(() => {
    const control = this.control();
    return control ? control() : null;
  });
  protected readonly selectionValue = computed(() => {
    const field = this.field();
    return field ? field.value() : this.value();
  });
  protected readonly viewOptions = computed(() => this.flattenOptions(this.options()).map((option, index) => this.toViewOption(option, index)));
  protected readonly filteredOptions = computed(() => this.filterOptions(this.viewOptions(), this.query()));
  protected readonly isQueryReady = computed(() => {
    const min = Math.max(0, this.minQueryLength());
    return this.completeOnFocus() || this.query().trim().length >= min;
  });
  protected readonly visibleOptions = computed(() => this.isQueryReady() ? this.filteredOptions() : []);
  protected readonly optionGroups = computed(() => this.groupOptions(this.visibleOptions()));
  protected readonly hasGroupedOptions = computed(() => this.optionGroups().length > 1 || this.optionGroups().some(group => group.label !== ''));
  protected readonly minQueryHelp = computed(() => this.minQueryMessage().replace('{min}', String(Math.max(0, this.minQueryLength()))));
  protected readonly selectedOptions = computed(() => {
    const value = this.selectionValue();
    return Array.isArray(value) ? value : [];
  });
  protected readonly selectedViewOptions = computed(() =>
    this.selectedOptions().map((option, index) => this.toViewOption(option, index))
  );
  protected readonly visibleSelectedViewOptions = computed(() => {
    const max = Math.max(0, this.maxSelectedLabels());
    return max ? this.selectedViewOptions().slice(0, max) : [];
  });
  protected readonly hiddenSelectedCount = computed(() =>
    Math.max(0, this.selectedViewOptions().length - this.visibleSelectedViewOptions().length)
  );
  protected readonly hiddenSelectedLabel = computed(() =>
    this.selectedItemsLabel().replace('{0}', String(this.hiddenSelectedCount()))
  );
  protected readonly hasSelection = computed(() => {
    const value = this.selectionValue();
    return Array.isArray(value) ? value.length > 0 : value != null;
  });
  protected readonly isRequired = computed(() => this.field()?.required() || this.required());
  protected readonly isDisabled = computed(() => this.field()?.disabled() || this.disabled());
  protected readonly isReadonly = computed(() => this.field()?.readonly() || this.readonly());
  protected readonly showErrors = computed(() => {
    const field = this.field();
    return field ? shouldShowErrors(field) : this.invalid() && (this.dirty() || this.touched());
  });
  protected readonly hintId = computed(() => this.hint() ? `${this.inputId()}-hint` : null);
  protected readonly errorId = computed(() => this.showErrors() ? `${this.inputId()}-error` : null);
  protected readonly describedBy = computed(() => [this.hintId(), this.errorId()].filter(Boolean).join(' ') || null);
  protected readonly errorMessage = computed(() => {
    const field = this.field();
    if (field) {
      return fieldErrorMessage(field, { requiredMessage: this.requiredMessage() });
    }

    return this.inputErrorMessage();
  });
  protected readonly queryValue = computed(() => {
    const value = this.selectionValue();
    return !this.multiple() && value && !Array.isArray(value) ? this.toViewOption(value, 0).label : this.query();
  });
  protected readonly hasSuffixAction = computed(() =>
    (this.showClear() && this.hasSelection() && !this.isReadonly()) || (this.dropdown() && !this.isReadonly())
  );
  protected readonly safeVirtualScrollItemSize = computed(() => Math.max(32, Number(this.virtualScrollItemSize()) || 38));
  protected readonly useVirtualScroll = computed(() =>
    this.virtualScroll() && !this.hasGroupedOptions() && this.visibleOptions().length > 0
  );
  protected readonly virtualPanelHeight = computed(() => {
    const itemSize = this.safeVirtualScrollItemSize();
    const visibleRows = Math.min(6, Math.max(1, this.visibleOptions().length));
    return itemSize * visibleRows;
  });
  protected readonly floatLabelMode = computed(() => Boolean(this.label()) || this.floatLabel() ? 'always' : 'auto');
  protected readonly styleClass = computed(() => ['ui-autocomplete-wrapper', this.autocompleteClass()].filter(Boolean).join(' '));
  protected readonly showClearAction = computed(() => this.showClear() && this.hasSelection() && !this.isReadonly());
  protected readonly showDropdownAction = computed(() => this.dropdown() && !this.isReadonly());

  protected readonly trackByViewOption = (_: number, option: UiAutocompleteViewOption): string => option.trackId;

  protected readonly displayOption = (option: UIAutocompleteOption | string | null): string => {
    if (!option) {
      return '';
    }
    if (typeof option === 'string') {
      return option;
    }
    return this.toViewOption(option, 0).label;
  };

  constructor() {
    effect(() => {
      const input = this.matInput();
      if (!input) {
        return;
      }

      input.errorState = this.showErrors();
      input.stateChanges.next();
    });
  }

  ngOnDestroy(): void {
    this.clearSearchTimer();
  }

  handleInput(event: Event): void {
    if (this.isReadonly() || this.isDisabled()) {
      return;
    }

    const nextQuery = uiInputValue(event);
    const value = this.selectionValue();
    this.query.set(nextQuery);

    if (!this.multiple() && value && !Array.isArray(value) && nextQuery !== this.toViewOption(value, 0).label) {
      this.commitSelection(null);
      this.selectionChange.emit(null);
    }

    this.scheduleSearch(nextQuery);
  }

  handleBlur(trigger: MatAutocompleteTrigger): void {
    this.markTouched();
    if (this.forceSelection() && !this.multiple() && this.query().trim() && !this.selectionValue()) {
      this.query.set('');
      this.clearSearchTimer();
    }
    trigger.closePanel();
    this.touch.emit();
    this.onBlur.emit();
  }

  handleFocus(): void {
    if (this.completeOnFocus() && !this.isReadonly() && !this.isDisabled()) {
      this.scheduleSearch(this.query());
    }
    this.onFocus.emit();
  }

  onItemSelected(event: MatAutocompleteSelectedEvent): void {
    this.onItemSelect(event.option.value as UIAutocompleteOption);
  }

  onItemSelect(option: UIAutocompleteOption): void {
    if (this.isReadonly() || this.isDisabled() || this.toViewOption(option, 0).disabled) {
      return;
    }

    if (this.multiple()) {
      const currentValue = this.selectedOptions();
      if (!currentValue.some(selected => selected.id === option.id)) {
        const nextValue = [...currentValue, option];
        this.commitSelection(nextValue);
        this.selectionChange.emit(nextValue);
      }
      this.query.set('');
    } else {
      this.commitSelection(option);
      this.query.set(this.toViewOption(option, 0).label);
      this.selectionChange.emit(option);
    }

    this.clearSearchTimer();
    this.select.emit(option);
  }

  onItemUnselect(option: UIAutocompleteOption): void {
    if (this.isReadonly() || this.isDisabled()) {
      return;
    }

    const nextValue = this.selectedOptions().filter(selected => selected.id !== option.id);
    this.commitSelection(nextValue);
    this.unselect.emit(option);
    this.selectionChange.emit(nextValue);
  }

  onClearEvent(event?: MouseEvent): void {
    event?.preventDefault();
    event?.stopPropagation();
    if (this.isReadonly() || this.isDisabled()) {
      return;
    }

    const value = this.multiple() ? [] : null;
    this.commitSelection(value);
    this.query.set('');
    this.clearSearchTimer();
    this.selectionChange.emit(value);
    this.clear.emit();
  }

  protected openPanel(input: HTMLInputElement, trigger: MatAutocompleteTrigger): void {
    if (this.isReadonly() || this.isDisabled()) {
      return;
    }

    input.focus();
    this.scheduleSearch(this.query());
    trigger.openPanel();
  }

  reset(): void {
    this.query.set('');
    this.clearSearchTimer();
  }

  private commitSelection(value: UIAutocompleteSelection): void {
    const field = this.field();
    if (field) {
      field.value.set(value);
      field.markAsDirty();
      return;
    }

    this.value.set(value);
  }

  private markTouched(): void {
    this.field()?.markAsTouched();
  }

  private flattenOptions(options: readonly UIAutocompleteOption[], inheritedGroup = ''): UIAutocompleteOption[] {
    return options.flatMap(option => {
      const group = option.group ?? option.groupName ?? inheritedGroup;
      if (option.groupItems?.length) {
        return this.flattenOptions(option.groupItems, group || String(option.label ?? option.value ?? ''));
      }

      return option.hidden ? [] : [{ ...option, group }];
    });
  }

  private filterOptions(options: UiAutocompleteViewOption[], query: string): UiAutocompleteViewOption[] {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) {
      return options;
    }

    return options.filter(option => `${option.label} ${option.description}`.toLowerCase().includes(normalizedQuery));
  }

  private groupOptions(options: UiAutocompleteViewOption[]): UiAutocompleteOptionGroup[] {
    const groups = new Map<string, UiAutocompleteViewOption[]>();
    const shouldGroup = options.some(option => option.group);

    options.forEach(option => {
      const label = option.group || (shouldGroup ? this.ungroupedLabel() : '');
      const groupOptions = groups.get(label) ?? [];
      groupOptions.push(option);
      groups.set(label, groupOptions);
    });

    return Array.from(groups.entries()).map(([label, groupOptions], index) => ({
      label,
      options: groupOptions,
      trackId: `${index}:${label || 'ungrouped'}`
    }));
  }

  private toViewOption(option: UIAutocompleteOption, index: number): UiAutocompleteViewOption {
    const label = this.resolveOptionString(option, this.optionLabel(), option.label ?? option.value);
    const description = this.resolveOptionString(option, this.optionDescription(), option.description ?? '');
    const group = this.resolveOptionString(option, this.optionGroup(), option.group ?? '');
    const icon = this.resolveOptionString(option, this.optionIcon(), option.icon ?? '');
    const disabled = this.resolveOptionBoolean(option, this.optionDisabled()) || option.disable === true || option.disabled === true;

    return {
      option,
      label,
      description,
      group,
      icon,
      disabled,
      removeLabel: `Remove ${label}`,
      trackId: `${index}:${option.id}:${label}`
    };
  }

  private scheduleSearch(query: string): void {
    if (query.trim().length < Math.max(0, this.minQueryLength()) && !this.completeOnFocus() && query.length > 0) {
      this.clearSearchTimer();
      return;
    }

    this.clearSearchTimer();
    const delay = Math.max(0, this.delay());
    if (delay === 0) {
      this.search.emit(query);
      return;
    }

    this.searchSubscription = uiDelayedValue(query, delay)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(searchQuery => {
        this.search.emit(searchQuery);
        this.searchSubscription = null;
      });
  }

  private clearSearchTimer(): void {
    if (this.searchSubscription) {
      this.searchSubscription.unsubscribe();
      this.searchSubscription = null;
    }
  }

  private inputErrorMessage(): string {
    if (!this.showErrors()) {
      return '';
    }

    const errors = this.errors();
    const firstError = errors[0];
    const signalMessage = firstError ? this.resolveSignalErrorMessage(firstError) : '';

    return errors.some(error => error.kind === 'required')
      ? this.requiredMessage() || signalMessage || 'This field is required'
      : signalMessage || 'Invalid value';
  }

  private resolveSignalErrorMessage(error: ValidationError.WithOptionalFieldTree): string {
    const maybeMessage = (error as { message?: unknown }).message;
    return typeof maybeMessage === 'string' ? maybeMessage : '';
  }

  private resolveOptionString(option: UIAutocompleteOption, key: string, fallback: unknown): string {
    const value = this.optionProperty(option, key) ?? fallback;
    return value == null || typeof value === 'object' ? '' : String(value);
  }

  private resolveOptionBoolean(option: UIAutocompleteOption, key: string): boolean {
    return this.optionProperty(option, key) === true;
  }

  private optionProperty(option: UIAutocompleteOption, key: string): unknown {
    return readOptionProperty(option, key);
  }
}
