import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Field, FormField } from '@angular/forms/signals';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { fieldErrorMessage, shouldShowErrors } from '../shared/signal-field-control';

@Component({
  selector: 'ui-toggle',
  standalone: true,
  imports: [FormField, MatSlideToggleModule],
  templateUrl: './ui-toggle.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-toggle.component.scss'
})
export class UiToggleComponent {
  control = input.required<Field<any>>();
  label = input<string>('');
  disabled = input<boolean>(false);
  required = input<boolean>(false);
  hint = input<string>('');
  inputId = input<string>(`ui-toggle-${Math.random().toString(36).substring(7)}`);
  requiredMessage = input<string>('');

  protected readonly field = computed(() => this.control()());
  protected readonly isRequired = computed(() => this.field().required() || this.required());
  protected readonly isDisabled = computed(() => this.field().disabled() || this.disabled());
  protected readonly showErrors = computed(() => shouldShowErrors(this.field()));
  protected readonly errorMessage = computed(() => fieldErrorMessage(this.field(), {
    requiredMessage: this.requiredMessage()
  }));
}
