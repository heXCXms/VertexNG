import { Component, input, output, model, computed, effect, contentChild, TemplateRef, ViewChild } from '@angular/core';
import { CommonModule, NgTemplateOutlet } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { InputNumber, InputNumberModule, InputNumberInputEvent } from 'primeng/inputnumber';
import { FloatLabelModule } from 'primeng/floatlabel';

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
    InputNumberModule,
    FloatLabelModule
  ],
  template: `
    <div class="ui-input-number-wrapper" [class.has-error]="hasError()" [ngClass]="wrapperClasses()">
      @if (floatLabel()) {
        <p-floatlabel [variant]="floatLabelVariant()">
          <ng-container *ngTemplateOutlet="numberInputTpl" />
          <label [for]="inputId()">{{ label() }}</label>
        </p-floatlabel>
      } @else {
        @if (label()) {
          <label [for]="inputId()" class="ui-label">
            {{ label() }}
            @if (required()) {
              <span class="required-mark">*</span>
            }
          </label>
        }
        <ng-container *ngTemplateOutlet="numberInputTpl" />
      }

      <ng-template #numberInputTpl>
        <div class="input-container">

          <ng-container *ngTemplateOutlet="slotPrefix()" />

          <p-inputNumber
            #inputNumber
            [formControl]="activeControl()"
            [inputId]="inputId()"
            [placeholder]="placeholder()"
            [min]="min()"
            [max]="max()"
            [step]="step()"
            [showButtons]="showButtons()"
            [buttonLayout]="buttonLayout()"
            [prefix]="prefix()"
            [suffix]="suffix()"
            [currency]="currency()"
            [mode]="effectiveMode()"
            [locale]="locale()"
            [minFractionDigits]="minFractionDigits()"
            [maxFractionDigits]="maxFractionDigits()"
            [useGrouping]="useGrouping()"
            [readonly]="readonly()"
            [allowEmpty]="allowEmpty()"
            [inputStyleClass]="computedInputStyleClass()"
            [styleClass]="styleClass()"
            (onInput)="handleInput($event)"
            (onBlur)="handleBlur($event)"
            (onFocus)="handleFocus($event)"
            (onKeyDown)="handleKeyDown($event)"
          />


          <ng-container *ngTemplateOutlet="slotSuffix()" />
        </div>
      </ng-template>

      @if (hint() && !hasError()) {
        <small class="ui-hint">{{ hint() }}</small>
      }

      @if (hasError()) {
        <small class="ui-error">
          @if (slotError()) {
            <ng-container *ngTemplateOutlet="slotError(); context: { $implicit: activeControl().errors }" />
          } @else {
            {{ errorMessage() }}
          }
        </small>
      }
    </div>
  `,
  styles: [`
    .ui-input-number-wrapper {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      width: 100%;

      .ui-label {
        font-weight: 500;
        color: var(#1e293b);

        .required-mark {
          color: var(#ef4444);
          margin-left: 2px;
        }
      }

      .input-container {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        width: 100%;
      }

      .ui-hint {
        color: var(#757373, #64748b);
        font-size: 0.875rem;
      }

      .ui-error {
        color: var(#fd0000, #ef4444);
        font-size: 0.875rem;
      }

      p-inputNumber, ::ng-deep .p-inputnumber {
        width: 100%;
      }

      &.has-error ::ng-deep .p-inputnumber-input {
        border-color: var(#fd0000, #ef4444) !important;
      }



      &.width-sm {
        max-width: 8rem;
      }

      &.width-md {
        max-width: 16rem;
      }

      &.width-lg {
        max-width: 24rem;
      }

      &.width-full {
        width: 100%;
        max-width: none;
      }



      &.text-left ::ng-deep .p-inputnumber-input {
        text-align: left;
      }

      &.text-center ::ng-deep .p-inputnumber-input {
        text-align: center;
      }

      &.text-right ::ng-deep .p-inputnumber-input {
        text-align: right;
      }



      &.no-border ::ng-deep .p-inputnumber-input {
        border: none;
        box-shadow: none;
        background: transparent;
      }



      &.intact ::ng-deep .p-inputnumber-input {
        border-color: transparent;
        background: transparent;

        &:hover, &:focus {
          border-color: var(#757373, #64748b);
        }
      }
    }
  `]
})
export class UiInputNumberComponent {
  @ViewChild('inputNumber') inputNumberRef!: InputNumber;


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


  onInput = output<InputNumberInputEvent>();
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


  handleInput(event: InputNumberInputEvent): void {
    this.onInput.emit(event);
    if (this.control()) {
      this.onValueChange.emit(event.value as number | null);
    }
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
    this.inputNumberRef?.input?.nativeElement?.focus();
  }

  clear(): void {
    this.activeControl().reset();
    this.onClear.emit();
  }

  select(): void {
    this.inputNumberRef?.input?.nativeElement?.select();
  }
}
