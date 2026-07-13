import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatCheckboxChange, MatCheckboxModule } from '@angular/material/checkbox';
import { Field } from '@angular/forms/signals';
import { createUiId } from '@vertexng/design-system-types';
import { fieldErrorMessage, shouldShowErrors } from '../shared/signal-field-control';

export interface CheckboxOption {
  label: string;
  value: unknown;
  disabled?: boolean;
  description?: string;
}

export type CheckboxLayout = 'horizontal' | 'vertical';

interface CheckboxViewOption extends CheckboxOption {
  selected: boolean;
  disabledState: boolean;
  trackId: string;
}

interface CheckboxGroupRenderView {
  wrapperClasses: string;
  describedBy: string | null;
  invalid: boolean;
  label: string;
  labelId: string | null;
  required: boolean;
  options: CheckboxViewOption[];
  hasOptions: boolean;
  emptyMessage: string;
  showErrors: boolean;
  subscriptId: string | null;
  hint: string;
  errorMessage: string;
}

@Component({
  selector: 'ui-checkbox-group',
  standalone: true,
  imports: [MatCheckboxModule],
  templateUrl: './ui-checkbox-group.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-checkbox-group.component.scss'
})
export class UiCheckboxGroupComponent {
  control = input.required<Field<unknown[]>>();
  options = input<readonly CheckboxOption[]>([]);
  label = input<string>('');
  name = input<string>('');
  layout = input<CheckboxLayout>('vertical');
  disabled = input<boolean>(false);
  readonly = input<boolean>(false);
  required = input<boolean>(false);
  hint = input<string>('');
  inputId = input<string>(createUiId('ui-checkbox-group'));
  requiredMessage = input<string>('');
  emptyMessage = input<string>('No options available');

  selectionChange = output<unknown[]>();
  onBlur = output<void>();

  protected readonly field = computed(() => this.control()());
  protected readonly selectedValues = computed<unknown[]>(() => {
    const value = this.field().value();
    return Array.isArray(value) ? value : [];
  });
  protected readonly viewOptions = computed<CheckboxViewOption[]>(() =>
    this.options().map((option, index) => {
      const disabledState = this.isDisabled() || this.isReadonly() || Boolean(option.disabled);

      return {
        ...option,
        disabledState,
        selected: this.selectedValues().includes(option.value),
        trackId: `${index}:${String(option.value)}:${option.label}`
      };
    })
  );
  protected readonly hasOptions = computed(() => this.viewOptions().length > 0);
  protected readonly isRequired = computed(() => this.field().required() || this.required());
  protected readonly isDisabled = computed(() => this.field().disabled() || this.disabled());
  protected readonly isReadonly = computed(() => this.field().readonly() || this.readonly());
  protected readonly labelId = computed(() => this.label() ? `${this.inputId()}-label` : null);
  protected readonly subscriptId = computed(() => this.showErrors() || this.hint() ? `${this.inputId()}-subscript` : null);
  protected readonly showErrors = computed(() => shouldShowErrors(this.field()));
  protected readonly errorMessage = computed(() => fieldErrorMessage(this.field(), {
    requiredMessage: this.requiredMessage()
  }));
  protected readonly checkboxGroupView = computed<CheckboxGroupRenderView>(() => ({
    wrapperClasses: [
      'ui-checkbox-group-wrapper',
      this.layout() === 'horizontal' ? 'horizontal' : ''
    ].filter(Boolean).join(' '),
    describedBy: this.subscriptId(),
    invalid: this.showErrors(),
    label: this.label(),
    labelId: this.labelId(),
    required: this.isRequired(),
    options: this.viewOptions(),
    hasOptions: this.hasOptions(),
    emptyMessage: this.emptyMessage(),
    showErrors: this.showErrors(),
    subscriptId: this.subscriptId(),
    hint: this.hint(),
    errorMessage: this.errorMessage()
  }));

  handleOptionChange(option: CheckboxOption, event: MatCheckboxChange): void {
    if (this.isReadonly()) {
      event.source.checked = this.selectedValues().includes(option.value);
      return;
    }

    const values = this.selectedValues();
    const nextValue = event.checked
      ? values.includes(option.value) ? values : [...values, option.value]
      : values.filter(value => value !== option.value);

    this.field().value.set(nextValue);
    this.field().markAsDirty();
    this.selectionChange.emit(nextValue);
  }

  handleBlur(): void {
    this.field().markAsTouched();
    this.onBlur.emit();
  }
}
