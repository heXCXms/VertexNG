import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Field } from '@angular/forms/signals';
import { createUiId } from '@vertexng/design-system-types';
import { fieldErrorMessage, shouldShowErrors } from '../shared/signal-field-control';

export interface RadioOption {
  label: string;
  value: unknown;
  disabled?: boolean;
  description?: string;
}

export type RadioLayout = 'horizontal' | 'vertical';

interface RadioViewOption extends RadioOption {
  id: string;
  selected: boolean;
  disabledState: boolean;
  trackId: string;
}

interface RadioGroupRenderView {
  wrapperClasses: string;
  describedBy: string | null;
  invalid: boolean;
  label: string;
  labelId: string | null;
  required: boolean;
  name: string;
  options: RadioViewOption[];
  hasOptions: boolean;
  emptyMessage: string;
  showErrors: boolean;
  subscriptId: string | null;
  hint: string;
  errorMessage: string;
}

@Component({
  selector: 'ui-radio-group',
  standalone: true,
  templateUrl: './ui-radio-group.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-radio-group.component.scss'
})
export class UiRadioGroupComponent {
  control = input.required<Field<unknown>>();
  options = input<readonly RadioOption[]>([]);
  label = input<string>('');
  name = input<string>(createUiId('ui-radio-group'));
  layout = input<RadioLayout>('vertical');
  disabled = input<boolean>(false);
  readonly = input<boolean>(false);
  required = input<boolean>(false);
  hint = input<string>('');
  inputId = input<string>(createUiId('ui-radio-group'));
  requiredMessage = input<string>('');
  emptyMessage = input<string>('No options available');

  valueChange = output<unknown>();
  onBlur = output<void>();

  protected readonly field = computed(() => this.control()());
  protected readonly viewOptions = computed<RadioViewOption[]>(() =>
    this.options().map((option, index) => ({
      ...option,
      id: `${this.inputId()}-${index}`,
      selected: Object.is(option.value, this.currentValue()),
      disabledState: this.isDisabled() || this.isReadonly() || Boolean(option.disabled),
      trackId: `${index}:${String(option.value)}:${option.label}`
    }))
  );
  protected readonly hasOptions = computed(() => this.viewOptions().length > 0);
  protected readonly isRequired = computed(() => this.field().required() || this.required());
  protected readonly isDisabled = computed(() => this.field().disabled() || this.disabled());
  protected readonly isReadonly = computed(() => this.field().readonly() || this.readonly());
  protected readonly labelId = computed(() => this.label() ? `${this.inputId()}-label` : null);
  protected readonly subscriptId = computed(() => this.showErrors() || this.hint() ? `${this.inputId()}-subscript` : null);
  protected readonly showErrors = computed(() => shouldShowErrors(this.field()));
  protected readonly currentValue = computed(() => this.field().value());
  protected readonly errorMessage = computed(() => fieldErrorMessage(this.field(), {
    requiredMessage: this.requiredMessage()
  }));
  protected readonly radioGroupView = computed<RadioGroupRenderView>(() => ({
    wrapperClasses: [
      'ui-radio-group-wrapper',
      this.layout() === 'horizontal' ? 'horizontal' : ''
    ].filter(Boolean).join(' '),
    describedBy: this.subscriptId(),
    invalid: this.showErrors(),
    label: this.label(),
    labelId: this.labelId(),
    required: this.isRequired(),
    name: this.name(),
    options: this.viewOptions(),
    hasOptions: this.hasOptions(),
    emptyMessage: this.emptyMessage(),
    showErrors: this.showErrors(),
    subscriptId: this.subscriptId(),
    hint: this.hint(),
    errorMessage: this.errorMessage()
  }));

  handleOptionChange(option: RadioOption, event: Event): void {
    if (this.isReadonly() || this.isDisabled()) {
      event.preventDefault();
      return;
    }

    this.field().value.set(option.value);
    this.field().markAsDirty();
    this.valueChange.emit(option.value);
  }

  handleBlur(): void {
    this.field().markAsTouched();
    this.onBlur.emit();
  }
}
