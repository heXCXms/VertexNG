import { Component, input, output, model, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { EditorModule } from 'primeng/editor';

@Component({
  selector: 'ui-editor',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, EditorModule],
  template: `
    <div class="ui-editor-wrapper" [class.has-error]="hasError()">
      @if (label()) {
        <label class="ui-label">
          {{ label() }}
          @if (required()) {
            <span class="required-mark">*</span>
          }
        </label>
      }

      <p-editor
        [formControl]="activeControl()"
        [style]="{ height: height() }"
        [placeholder]="placeholder()"
        [readonly]="readonly()"
        [formats]="formats()"
        (onTextChange)="onTextChangeEvent($event)"
        (onSelectionChange)="onSelectionChangeEvent($event)"
      />

      @if (hint() && !hasError()) {
        <small class="ui-hint">{{ hint() }}</small>
      }
      @if (hasError()) {
        <small class="ui-error">{{ errorMessage() }}</small>
      }
    </div>
  `,
  styles: [`
    .ui-editor-wrapper {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      width: 100%;

      .ui-label {
        font-weight: 500;
        color: #1e293b;
        .required-mark { color: red; margin-left: 2px; }
      }

      .ui-hint { color: #64748b; font-size: 0.875rem; }
      .ui-error { color: red; font-size: 0.875rem; }

      &.has-error {
        ::ng-deep .p-editor-container { border-color: red !important; }
      }
    }
  `]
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
