import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Field } from '@angular/forms/signals';
import { createUiId } from '@vertexng/design-system-types';

interface RadioRenderView {
  inputId: string;
  name: string;
  checked: boolean;
  disabled: boolean;
  label: string;
}

@Component({
  selector: 'ui-radio',
  standalone: true,
  templateUrl: './ui-radio.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-radio.component.scss'
})
export class UiRadioComponent {
  control = input.required<Field<unknown>>();
  label = input<string>('');
  name = input.required<string>();
  radioValue = input.required<unknown>();
  disabled = input<boolean>(false);
  readonly = input<boolean>(false);
  inputId = input<string>(createUiId('ui-radio'));

  valueChange = output<unknown>();
  onBlur = output<void>();

  protected readonly field = computed(() => this.control()());
  protected readonly isChecked = computed(() => Object.is(this.field().value(), this.radioValue()));
  protected readonly isDisabled = computed(() => this.field().disabled() || this.disabled());
  protected readonly isReadonly = computed(() => this.field().readonly() || this.readonly());
  protected readonly radioView = computed<RadioRenderView>(() => ({
    inputId: this.inputId(),
    name: this.name(),
    checked: this.isChecked(),
    disabled: this.isDisabled() || this.isReadonly(),
    label: this.label()
  }));

  selectValue(event?: Event): void {
    if (this.isDisabled() || this.isReadonly()) {
      event?.preventDefault();
      return;
    }
    this.field().value.set(this.radioValue());
    this.field().markAsDirty();
    this.valueChange.emit(this.radioValue());
  }

  handleBlur(): void {
    this.field().markAsTouched();
    this.onBlur.emit();
  }
}
