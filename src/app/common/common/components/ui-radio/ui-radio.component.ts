import { Component, input, output, model, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RadioButtonModule } from 'primeng/radiobutton';

@Component({
  selector: 'ui-radio',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RadioButtonModule],
  template: `
    <div class="ui-radio-wrapper">
      <p-radioButton
        [formControl]="activeControl()"
        [inputId]="inputId()"
        [name]="name()"
        [value]="radioValue()"
      />
      @if (label()) {
        <label [for]="inputId()" class="ui-radio-label">
          {{ label() }}
        </label>
      }
    </div>
  `,
  styles: [`
    .ui-radio-wrapper {
      display: flex;
      align-items: center;
      gap: 0.5rem;

      .ui-radio-label {
        cursor: pointer;
        user-select: none;
      }
    }
  `]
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
}
