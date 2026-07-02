import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatRadioModule } from '@angular/material/radio';
import { Field, FormField } from '@angular/forms/signals';
import { fieldErrorMessage, shouldShowErrors } from '../shared/signal-field-control';

export interface RadioOption {
  label: string;
  value: any;
  disabled?: boolean;
}

export type RadioLayout = 'horizontal' | 'vertical';

@Component({
  selector: 'ui-radio-group',
  standalone: true,
  imports: [FormField, MatRadioModule],
  templateUrl: './ui-radio-group.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-radio-group.component.scss'
})
export class UiRadioGroupComponent {
  control = input.required<Field<any>>();
  options = input<RadioOption[]>([]);
  label = input<string>('');
  name = input<string>(`radio-group-${Math.random().toString(36).substring(7)}`);
  layout = input<RadioLayout>('vertical');
  disabled = input<boolean>(false);
  required = input<boolean>(false);
  hint = input<string>('');
  inputId = input<string>(`ui-radio-group-${Math.random().toString(36).substring(7)}`);
  requiredMessage = input<string>('');

  protected readonly field = computed(() => this.control()());
  protected readonly isRequired = computed(() => this.field().required() || this.required());
  protected readonly isDisabled = computed(() => this.field().disabled() || this.disabled());
  protected readonly showErrors = computed(() => shouldShowErrors(this.field()));
  protected readonly errorMessage = computed(() => fieldErrorMessage(this.field(), {
    requiredMessage: this.requiredMessage()
  }));
}
