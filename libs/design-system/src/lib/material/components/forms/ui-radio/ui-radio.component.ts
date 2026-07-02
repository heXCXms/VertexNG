import { Component, computed, input } from '@angular/core';
import { MatRadioModule } from '@angular/material/radio';
import { Field } from '@angular/forms/signals';

@Component({
  selector: 'ui-radio',
  standalone: true,
  imports: [MatRadioModule],
  templateUrl: './ui-radio.component.html',
  styleUrl: './ui-radio.component.scss'
})
export class UiRadioComponent {
  control = input.required<Field<any>>();
  label = input<string>('');
  name = input.required<string>();
  radioValue = input.required<any>();
  disabled = input<boolean>(false);
  inputId = input<string>(`ui-radio-${Math.random().toString(36).substring(7)}`);

  protected readonly field = computed(() => this.control()());
  protected readonly isChecked = computed(() => this.field().value() === this.radioValue());
  protected readonly isDisabled = computed(() => this.field().disabled() || this.disabled());

  selectValue(): void {
    if (this.isDisabled()) {
      return;
    }
    this.field().value.set(this.radioValue());
    this.field().markAsDirty();
  }

  handleBlur(): void {
    this.field().markAsTouched();
  }
}
