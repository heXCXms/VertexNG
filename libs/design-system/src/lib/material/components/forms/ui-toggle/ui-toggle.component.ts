import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Field } from '@angular/forms/signals';
import { createUiId } from '@vertexng/design-system-types';
import { uiCheckboxChecked } from '../../shared/dom-event-value';
import { fieldErrorMessage, shouldShowErrors } from '../shared/signal-field-control';

interface ToggleRenderView {
  inputId: string;
  checked: boolean;
  disabled: boolean;
  readonly: boolean;
  required: boolean;
  subscriptId: string | null;
  showErrors: boolean;
  label: string;
  hint: string;
  errorMessage: string;
}

@Component({
  selector: 'ui-toggle',
  standalone: true,
  templateUrl: './ui-toggle.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-toggle.component.scss'
})
export class UiToggleComponent {
  control = input.required<Field<boolean>>();
  label = input<string>('');
  disabled = input<boolean>(false);
  readonly = input<boolean>(false);
  required = input<boolean>(false);
  hint = input<string>('');
  inputId = input<string>(createUiId('ui-toggle'));
  requiredMessage = input<string>('');

  valueChange = output<boolean>();
  onBlur = output<void>();

  protected readonly field = computed(() => this.control()());
  protected readonly isChecked = computed(() => Boolean(this.field().value()));
  protected readonly isRequired = computed(() => this.field().required() || this.required());
  protected readonly isDisabled = computed(() => this.field().disabled() || this.disabled());
  protected readonly isReadonly = computed(() => this.field().readonly() || this.readonly());
  protected readonly subscriptId = computed(() => this.showErrors() || this.hint() ? `${this.inputId()}-subscript` : null);
  protected readonly showErrors = computed(() => shouldShowErrors(this.field()));
  protected readonly errorMessage = computed(() => fieldErrorMessage(this.field(), {
    requiredMessage: this.requiredMessage()
  }));
  protected readonly toggleView = computed<ToggleRenderView>(() => {
    const readonly = this.isReadonly();

    return {
      inputId: this.inputId(),
      checked: this.isChecked(),
      disabled: this.isDisabled() || readonly,
      readonly,
      required: this.isRequired(),
      subscriptId: this.subscriptId(),
      showErrors: this.showErrors(),
      label: this.label(),
      hint: this.hint(),
      errorMessage: this.errorMessage()
    };
  });

  handleValueChange(event: Event): void {
    if (this.isReadonly() || this.isDisabled()) {
      event.preventDefault();
      return;
    }

    const checked = uiCheckboxChecked(event);
    this.field().value.set(checked);
    this.field().markAsDirty();

    this.valueChange.emit(checked);
  }

  handleBlur(): void {
    this.field().markAsTouched();
    this.onBlur.emit();
  }
}
