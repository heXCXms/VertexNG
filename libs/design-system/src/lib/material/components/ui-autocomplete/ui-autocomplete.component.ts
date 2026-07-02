import { ChangeDetectionStrategy, Component, computed, effect, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import {
  UIAutocompleteOption,
  UIAutocompleteSelection
} from '@angular-signal-form-design-system/design-system-types/interface/UIAutocompleteOption';
import {createUiId} from '@angular-signal-form-design-system/design-system-types/types/ui-id';

export type FloatLabelVariant = 'in' | 'over' | 'on';

@Component({
  selector: 'ui-autocomplete',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatAutocompleteModule,
    MatButtonModule,
    MatChipsModule,
    MatFormFieldModule,
    MatInputModule
  ],
  templateUrl: './ui-autocomplete.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-autocomplete.component.scss'
})
export class UiAutocompleteComponent {
  private readonly query = signal('');
  protected readonly queryControl = new FormControl<string>('', {nonNullable: true});

  control = input<FormControl<UIAutocompleteSelection> | null>(new FormControl<UIAutocompleteSelection>(null));
  options = input<UIAutocompleteOption[]>([]);
  label = input<string>('');
  placeholder = input<string>('');
  disabled = input<boolean>(false);
  readonly = input<boolean>(false);
  floatLabel = input<boolean>(false);
  floatLabelVariant = input<FloatLabelVariant>('in');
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

  onBlur = output<void>();
  onFocus = output<void>();
  search = output<string>();
  select = output<UIAutocompleteOption>();
  unselect = output<UIAutocompleteOption>();
  selectionChange = output<UIAutocompleteSelection>();
  clear = output<void>();

  filteredOptions = computed(() => this.filterOptions(this.options(), this.query()));
  isRequired = computed(() => this.control()?.hasValidator(Validators.required) ?? false);
  selectedOptions = computed(() => {
    const value = this.control()?.value;
    return Array.isArray(value) ? value : [];
  });
  isDisabled = computed(() => this.disabled() || this.control()?.disabled);

  constructor() {
    this.queryControl.valueChanges.subscribe(query => {
      const nextQuery = query ?? '';
      this.query.set(nextQuery);
      if (nextQuery.length >= this.minQueryLength() || nextQuery.length === 0 || this.completeOnFocus()) {
        this.search.emit(nextQuery);
      }
    });

    effect(() => {
      if (this.isDisabled()) {
        this.queryControl.disable({emitEvent: false});
      } else {
        this.queryControl.enable({emitEvent: false});
      }
    });
  }

  handleBlur(): void {
    this.control()?.markAsTouched();
    if (this.forceSelection() && !this.multiple() && this.queryControl.value && !this.control()?.value) {
      this.queryControl.setValue('', {emitEvent: false});
    }
    this.onBlur.emit();
  }

  handleFocus(): void {
    if (this.completeOnFocus()) {
      this.search.emit(this.queryControl.value ?? '');
    }
    this.onFocus.emit();
  }

  onItemSelect(option: UIAutocompleteOption): void {
    if (this.readonly() || option.disable) {
      return;
    }

    if (this.multiple()) {
      const currentValue = this.selectedOptions();
      if (!currentValue.some(selected => selected.id === option.id)) {
        const nextValue = [...currentValue, option];
        this.control()?.setValue(nextValue);
        this.selectionChange.emit(nextValue);
      }
      this.queryControl.setValue('', {emitEvent: false});
    } else {
      this.control()?.setValue(option);
      this.queryControl.setValue(String(option.value ?? ''), {emitEvent: false});
      this.selectionChange.emit(option);
    }

    this.control()?.markAsDirty();
    this.select.emit(option);
  }

  onItemUnselect(option: UIAutocompleteOption): void {
    if (this.readonly()) {
      return;
    }

    const nextValue = this.selectedOptions().filter(selected => selected.id !== option.id);
    this.control()?.setValue(nextValue);
    this.control()?.markAsDirty();
    this.unselect.emit(option);
    this.selectionChange.emit(nextValue);
  }

  onClearEvent(): void {
    const value = this.multiple() ? [] : null;
    this.control()?.setValue(value);
    this.queryControl.setValue('', {emitEvent: false});
    this.control()?.markAsDirty();
    this.selectionChange.emit(value);
    this.clear.emit();
  }

  displayOption(option: UIAutocompleteOption | null): string {
    return option ? String(option.value ?? '') : '';
  }

  private filterOptions(options: UIAutocompleteOption[], query: string): UIAutocompleteOption[] {
    const normalizedQuery = query.trim().toLowerCase();
    if (!normalizedQuery) {
      return options;
    }

    return options.filter(option => String(option.value ?? '').toLowerCase().includes(normalizedQuery));
  }
}
