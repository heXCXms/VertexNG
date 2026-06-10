import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import {
  AutoCompleteCompleteEvent,
  AutoCompleteModule,
  AutoCompleteSelectEvent,
  AutoCompleteUnselectEvent
} from 'primeng/autocomplete';
import { FloatLabelModule } from 'primeng/floatlabel';
import {
  UIAutocompleteOption,
  UIAutocompleteSelection
} from '@ui/common/resources/interface/UIAutocompleteOption';
import {createUiId} from '@ui/common/resources/types/ui-id';

export type FloatLabelVariant = 'in' | 'over' | 'on';

@Component({
  selector: 'ui-autocomplete',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, AutoCompleteModule, FloatLabelModule],
  templateUrl: './ui-autocomplete.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-autocomplete.component.scss'
})
export class UiAutocompleteComponent {
  private readonly query = signal('');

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

  handleBlur(): void {
    this.control()?.markAsTouched();
    this.onBlur.emit();
  }

  onSearch(event: AutoCompleteCompleteEvent): void {
    this.query.set(event.query ?? '');
    this.search.emit(event.query);
  }

  onItemSelect(event: AutoCompleteSelectEvent): void {
    const value = event.value as UIAutocompleteOption;
    this.select.emit(value);
    this.selectionChange.emit(this.control()?.value ?? null);
  }

  onItemUnselect(event: AutoCompleteUnselectEvent): void {
    this.unselect.emit(event.value as UIAutocompleteOption);
    this.selectionChange.emit(this.control()?.value ?? null);
  }

  onClearEvent(): void {
    const value = this.multiple() ? [] : null;
    this.control()?.setValue(value);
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
