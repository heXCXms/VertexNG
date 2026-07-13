import { ChangeDetectionStrategy, Component, ViewEncapsulation, computed, input, output } from '@angular/core';
import { Field } from '@angular/forms/signals';
import { UiSelectOptionInput } from '../shared/select-option';
import { UiInputComponent } from '../ui-input/ui-input.component';
import { UiMultiSelectComponent } from '../ui-multi-select/ui-multi-select.component';
import { UiSelectComponent } from '../ui-select/ui-select.component';

export interface UiSelectSearchValue {
  selection: unknown | unknown[];
  searchText: string;
}

@Component({
  selector: 'ui-select-search',
  standalone: true,
  imports: [UiInputComponent, UiMultiSelectComponent, UiSelectComponent],
  templateUrl: './ui-select-search.component.html',
  styleUrl: './ui-select-search.component.scss',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiSelectSearchComponent {
  selectionControl = input<Field<unknown> | null>(null);
  multipleSelectionControl = input<Field<unknown[]> | null>(null);
  searchControl = input.required<Field<string>>();
  options = input<readonly UiSelectOptionInput[]>([]);
  multiple = input(false);
  label = input('');
  selectionPlaceholder = input('Scope');
  searchPlaceholder = input('Search');
  disabled = input(false);
  readonly = input(false);
  required = input(false);
  showClear = input(true);
  disableSearchWithoutSelection = input(true);
  emitMode = input<'change' | 'submit'>('change');

  valueChange = output<UiSelectSearchValue>();
  selectionChange = output<unknown | unknown[]>();
  submitSearch = output<UiSelectSearchValue>();

  protected readonly selection = computed(() => this.multiple()
    ? this.multipleSelectionControl()?.().value() ?? []
    : this.selectionControl()?.().value() ?? null);
  protected readonly searchDisabled = computed(() => {
    const selection = this.selection();
    const missingSelection = Array.isArray(selection) ? selection.length === 0 : selection == null;
    return this.disabled() || (this.disableSearchWithoutSelection() && missingSelection);
  });

  protected changedSelection(value: unknown | unknown[]): void {
    this.selectionChange.emit(value);
    this.emitIfChange();
  }

  protected changedSearch(): void {
    this.emitIfChange();
  }

  protected submit(): void {
    const value = this.current();
    this.submitSearch.emit(value);
    this.valueChange.emit(value);
  }

  private emitIfChange(): void {
    if (this.emitMode() === 'change') {
      this.valueChange.emit(this.current());
    }
  }

  private current(): UiSelectSearchValue {
    return {
      selection: this.selection(),
      searchText: this.searchControl()().value()
    };
  }
}