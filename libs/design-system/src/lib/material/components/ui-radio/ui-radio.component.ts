import { Component, input, output, model, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatRadioModule } from '@angular/material/radio';

@Component({
  selector: 'ui-radio',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatRadioModule],
  templateUrl: './ui-radio.component.html',
  styleUrl: './ui-radio.component.scss'
})
export class UiRadioComponent {
  protected internalControl = new FormControl<any>(null);

  control = input<FormControl | null>(null);
  label = input<string>('');
  name = input.required<string>();
  radioValue = input.required<any>();
  disabled = input<boolean>(false);
  inputId = input<string>(`ui-radio-${Math.random().toString(36).substring(7)}`);

  valueChange = output<any>();

  value = model<any>(null);

  constructor() {
    effect(() => {
      const val = this.value();
      if (this.internalControl.value !== val && !this.control()) {
        this.internalControl.setValue(val, { emitEvent: false });
      }
    });

    effect(() => {
      const isDisabled = this.disabled();
      if (!this.control()) {
        isDisabled ? this.internalControl.disable({ emitEvent: false }) : this.internalControl.enable({ emitEvent: false });
      }
    });

    this.internalControl.valueChanges.subscribe(val => {
      if (!this.control()) {
        this.value.set(val);
        this.valueChange.emit(val);
      }
    });
  }

  activeControl = computed(() => this.control() ?? this.internalControl);
  isChecked = computed(() => this.activeControl().value === this.radioValue());
  isDisabled = computed(() => this.disabled() || this.activeControl().disabled);

  selectValue(): void {
    if (this.isDisabled()) {
      return;
    }
    const nextValue = this.radioValue();
    this.activeControl().setValue(nextValue);
    this.activeControl().markAsDirty();
    this.value.set(nextValue);
    this.valueChange.emit(nextValue);
  }
}
