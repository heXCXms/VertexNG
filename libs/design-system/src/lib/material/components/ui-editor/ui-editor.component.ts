import { Component, input, output, model, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'ui-editor',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatInputModule],
  templateUrl: './ui-editor.component.html',
  styleUrl: './ui-editor.component.scss'
})
export class UiEditorComponent {
  protected internalControl = new FormControl<string>('');

  control = input<FormControl | null>(null);
  label = input<string>('');
  placeholder = input<string>('');
  height = input<string>('320px');
  readonly = input<boolean>(false);
  disabled = input<boolean>(false);
  required = input<boolean>(false);
  formats = input<string[]>([]);
  hint = input<string>('');
  error = input<string>('');

  textChange = output<any>();
  selectionChange = output<any>();

  value = model<string>('');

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
        this.value.set(val ?? '');
      }
    });
  }

  activeControl = computed(() => this.control() ?? this.internalControl);

  hasError = computed(() => {
    if (this.error()) return true;
    const ctrl = this.activeControl();
    return ctrl.invalid && (ctrl.dirty || ctrl.touched);
  });

  errorMessage = computed(() => {
    if (this.error()) return this.error();
    const errors = this.activeControl().errors;
    if (!errors) return '';
    if (errors['required']) return 'This field is required';
    return 'Invalid content';
  });

  onTextChangeEvent(event: any): void {
    this.textChange.emit(event);
  }

  onSelectionChangeEvent(event: any): void {
    this.selectionChange.emit(event);
  }
}
