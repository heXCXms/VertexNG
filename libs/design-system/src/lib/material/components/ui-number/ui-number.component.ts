import { Component, input, output, model, computed, effect, contentChild, TemplateRef, ViewChild, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule, NgTemplateOutlet } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

export type FloatLabelVariant = 'in' | 'over' | 'on';
export type ButtonLayout = 'stacked' | 'horizontal' | 'vertical';
export type NumberMode = 'decimal' | 'currency';
export type InputSize = 'small' | 'large' | undefined;
export type InputWidth = 'sm' | 'md' | 'lg' | 'full';
export type TextAlign = 'left' | 'center' | 'right';

@Component({
  selector: 'ui-input-number',
  standalone: true,
  imports: [
    CommonModule,
    NgTemplateOutlet,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule
  ],
  templateUrl: './ui-number.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-number.component.scss'
})
export class UiInputNumberComponent {
  @ViewChild('numberInput') inputNumberRef!: {nativeElement: HTMLInputElement};


  slotPrefix = contentChild<TemplateRef<unknown>>('slotPrefix');
  slotSuffix = contentChild<TemplateRef<unknown>>('slotSuffix');
  slotError = contentChild<TemplateRef<unknown>>('slotError');


  protected internalControl = new FormControl<number | null>(null);


  control = input<FormControl<number | null> | null>(null);
  label = input<string>('');
  placeholder = input<string>('');
  disabled = input<boolean>(false);
  readonly = input<boolean>(false);
  required = input<boolean>(false);
  inputId = input<string>(`ui-number-${Math.random().toString(36).substring(7)}`);


  floatLabel = input<boolean>(false);
  floatLabelVariant = input<FloatLabelVariant>('in');


  min = input<number | undefined>(undefined);
  max = input<number | undefined>(undefined);
  step = input<number>(1);


  minFractionDigits = input<number | undefined>(undefined);
  maxFractionDigits = input<number | undefined>(undefined);
  allowEmpty = input<boolean>(true);


  showButtons = input<boolean>(false);
  buttonLayout = input<ButtonLayout>('stacked');


  prefix = input<string>('');
  suffix = input<string>('');
  currency = input<string | undefined>(undefined);
  mode = input<NumberMode>('decimal');
  locale = input<string>('en-US');
  useGrouping = input<boolean>(false);


  inputWidth = input<InputWidth>('full');
  textAlign = input<TextAlign>('left');
  noBorder = input<boolean>(false);
  intact = input<boolean>(false);
  styleClass = input<string>('');
  inputStyleClass = input<string>('');


  hint = input<string>('');
  error = input<string>('');
  errorRequired = input<string>('This field is required');
  errorMin = input<string>('');
  errorMax = input<string>('');
  errorPattern = input<string>('Invalid format');
  errorDuplicate = input<string>('Duplicate value');
  errorRange = input<string>('Invalid range');


  value = model<number | null>(null);


  onInput = output<Event>();
  onValueChange = output<number | null>();
  onBlur = output<Event>();
  onFocus = output<Event>();
  onKeyDown = output<KeyboardEvent>();
  onClear = output<void>();

  constructor() {

    effect(() => {
      const val = this.value();
      if (!this.control() && this.internalControl.value !== val) {
        this.internalControl.setValue(val, { emitEvent: false });
      }
    });


    effect(() => {
      const isDisabled = this.disabled();
      if (!this.control()) {
        isDisabled
          ? this.internalControl.disable({ emitEvent: false })
          : this.internalControl.enable({ emitEvent: false });
      }
    });


    this.internalControl.valueChanges.subscribe(val => {
      if (!this.control()) {
        this.value.set(val);
        this.onValueChange.emit(val);
      }
    });
  }


  activeControl = computed(() => this.control() ?? this.internalControl);

  effectiveMode = computed(() => this.currency() ? 'currency' : this.mode());

  wrapperClasses = computed(() => [
    `width-${this.inputWidth()}`,
    `text-${this.textAlign()}`,
    this.noBorder() ? 'no-border' : '',
    this.intact() ? 'intact' : ''
  ].filter(Boolean));

  computedInputStyleClass = computed(() => this.inputStyleClass());

  hasError = computed(() => {
    if (this.error()) return true;
    const ctrl = this.activeControl();
    return ctrl.invalid && (ctrl.dirty || ctrl.touched);
  });

  errorMessage = computed(() => {
    if (this.error()) return this.error();

    const errors = this.activeControl().errors;
    if (!errors) return '';

    if (errors['required']) return this.errorRequired();
    if (errors['min']) return this.errorMin() || `Minimum value is ${errors['min'].min}`;
    if (errors['max']) return this.errorMax() || `Maximum value is ${errors['max'].max}`;
    if (errors['pattern']) return this.errorPattern();
    if (errors['isDuplicate']) return this.errorDuplicate();
    if (errors['rangeInvalid']) return this.errorRange();

    return 'Invalid value';
  });


  handleInput(event: Event): void {
    this.onInput.emit(event);
    const inputElement = event.target as HTMLInputElement;
    const nextValue = inputElement.value === '' ? null : Number(inputElement.value);
    const normalizedValue = Number.isNaN(nextValue) ? null : nextValue;
    this.activeControl().setValue(normalizedValue);
    this.onValueChange.emit(normalizedValue);
  }

  handleBlur(event: Event): void {
    this.activeControl().markAsTouched();
    this.onBlur.emit(event);
  }

  handleFocus(event: Event): void {
    this.onFocus.emit(event);
  }

  handleKeyDown(event: KeyboardEvent): void {
    this.onKeyDown.emit(event);
  }


  focus(): void {
    this.inputNumberRef?.nativeElement?.focus();
  }

  clear(): void {
    this.activeControl().reset();
    this.onClear.emit();
  }

  select(): void {
    this.inputNumberRef?.nativeElement?.select();
  }
}
