import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { MatAutocompleteModule, MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Field } from '@angular/forms/signals';
import {
  UIAutocompleteOption,
  UIAutocompleteSelection
} from '@angular-signal-form-design-system/design-system-types/interface/UIAutocompleteOption';
import { createUiId } from '@angular-signal-form-design-system/design-system-types/types/ui-id';
import { fieldErrorMessage, shouldShowErrors } from '../shared/signal-field-control';

@Component({
  selector: 'ui-autocomplete',
  standalone: true,
  imports: [MatAutocompleteModule, MatButtonModule, MatChipsModule, MatFormFieldModule, MatInputModule],
  templateUrl: './ui-autocomplete.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-autocomplete.component.scss'
})
export class UiAutocompleteComponent {
  private readonly query = signal('');

  control = input.required<Field<UIAutocompleteSelection>>();
  options = input<UIAutocompleteOption[]>([]);
  label = input<string>('');
  placeholder = input<string>('');
  disabled = input<boolean>(false);
  readonly = input<boolean>(false);
  floatLabel = input<boolean>(false);
  hint = input<string>('');
  inputId = input<string>(createUiId('ui-autocomplete'));
  autocompleteClass = input<string>('');
  dropdown = input<boolean>(false);
  multiple = input<boolean>(false);
  forceSelection = input<boolean>(true);
  minQueryLength = input<number>(1);
  delay = input<number>(300);
  showEmptyMessage = input<boolean>(true);
  emptyMessage = input<string>('No results found');
  completeOnFocus = input<boolean>(false);
  showClear = input<boolean>(true);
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

  protected readonly field = computed(() => this.control()());
  protected readonly filteredOptions = computed(() => this.filterOptions(this.options(), this.query()));
  protected readonly selectedOptions = computed(() => {
    const value = this.field().value();
    return Array.isArray(value) ? value : [];
  });
  protected readonly isRequired = computed(() => this.field().required());
  protected readonly isDisabled = computed(() => this.field().disabled() || this.disabled());
  protected readonly isReadonly = computed(() => this.field().readonly() || this.readonly());
  protected readonly showErrors = computed(() => shouldShowErrors(this.field()));
  protected readonly errorMessage = computed(() => fieldErrorMessage(this.field(), {
    requiredMessage: this.requiredMessage()
  }));
  protected readonly queryValue = computed(() => {
    const value = this.field().value();
    return !this.multiple() && value && !Array.isArray(value) ? String(value.value ?? '') : this.query();
  });

  protected readonly displayOption = (option: UIAutocompleteOption | string | null): string => {
    if (!option) {
      return '';
    }
    if (typeof option === 'string') {
      return option;
    }
    return String(option.value ?? '');
  };

  handleInput(event: Event): void {
    const nextQuery = (event.target as HTMLInputElement).value;
    this.query.set(nextQuery);
    if (nextQuery.length >= this.minQueryLength() || nextQuery.length === 0 || this.completeOnFocus()) {
      this.search.emit(nextQuery);
    }
  }

  handleBlur(): void {
    this.field().markAsTouched();
    if (this.forceSelection() && !this.multiple() && this.query() && !this.field().value()) {
      this.query.set('');
    }
    this.onBlur.emit();
  }

  handleFocus(): void {
    if (this.completeOnFocus()) {
      this.search.emit(this.query());
    }
    this.onFocus.emit();
  }

  onItemSelected(event: MatAutocompleteSelectedEvent): void {
    this.onItemSelect(event.option.value as UIAutocompleteOption);
  }

  onItemSelect(option: UIAutocompleteOption): void {
    if (this.isReadonly() || option.disable) {
      return;
    }

    if (this.multiple()) {
      const currentValue = this.selectedOptions();
      if (!currentValue.some(selected => selected.id === option.id)) {
        const nextValue = [...currentValue, option];
        this.field().value.set(nextValue);
        this.selectionChange.emit(nextValue);
      }
      this.query.set('');
    } else {
      this.field().value.set(option);
      this.query.set(String(option.value ?? ''));
      this.selectionChange.emit(option);
    }

    this.field().markAsDirty();
    this.select.emit(option);
  }

  onItemUnselect(option: UIAutocompleteOption): void {
    if (this.isReadonly()) {
      return;
    }

    const nextValue = this.selectedOptions().filter(selected => selected.id !== option.id);
    this.field().value.set(nextValue);
    this.field().markAsDirty();
    this.unselect.emit(option);
    this.selectionChange.emit(nextValue);
  }

  onClearEvent(): void {
    const value = this.multiple() ? [] : null;
    this.field().value.set(value);
    this.query.set('');
    this.field().markAsDirty();
    this.selectionChange.emit(value);
    this.clear.emit();
  }

  private filterOptions(options: UIAutocompleteOption[], query: string): UIAutocompleteOption[] {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) {
      return options;
    }

    return options.filter(option => String(option.value ?? '').toLowerCase().includes(normalizedQuery));
  }
}
