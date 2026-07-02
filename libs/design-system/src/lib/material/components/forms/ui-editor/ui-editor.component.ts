import { Component, input, output, computed } from '@angular/core';
import { Field, FormField } from '@angular/forms/signals';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { fieldErrorMessage, shouldShowErrors } from '../shared/signal-field-control';

@Component({
  selector: 'ui-editor',
  standalone: true,
  imports: [FormField, MatFormFieldModule, MatInputModule],
  templateUrl: './ui-editor.component.html',
  styleUrl: './ui-editor.component.scss'
})
export class UiEditorComponent {
  control = input.required<Field<any>>();
  label = input<string>('');
  placeholder = input<string>('');
  height = input<string>('320px');
  readonly = input<boolean>(false);
  disabled = input<boolean>(false);
  required = input<boolean>(false);
  formats = input<string[]>([]);
  hint = input<string>('');
  requiredMessage = input<string>('');

  textChange = output<Event>();
  selectionChange = output<Event>();

  protected readonly field = computed(() => this.control()());
  protected readonly isRequired = computed(() => this.field().required() || this.required());
  protected readonly isDisabled = computed(() => this.field().disabled() || this.disabled());
  protected readonly showErrors = computed(() => shouldShowErrors(this.field()));
  protected readonly errorMessage = computed(() => fieldErrorMessage(this.field(), {
    requiredMessage: this.requiredMessage()
  }));

  handleInput(event: Event): void {
    this.textChange.emit(event);
  }

  handleSelectionChange(event: Event): void {
    this.selectionChange.emit(event);
  }
}
