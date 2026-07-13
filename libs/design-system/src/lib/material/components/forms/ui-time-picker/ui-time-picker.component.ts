import { UiIconComponent } from '../../data-display/ui-icon/ui-icon.component';
import { ConnectedPosition, OverlayModule } from '@angular/cdk/overlay';
import { ChangeDetectionStrategy, Component, ElementRef, HostListener, computed, inject, input, output, signal, viewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { Field } from '@angular/forms/signals';
import { createUiId } from '@vertexng/design-system-types';
import { uiInputElement } from '../../shared/dom-event-value';
import { fieldErrorMessage, shouldShowErrors } from '../shared/signal-field-control';

export type TimePickerHourFormat = '12' | '24';
export type TimePickerMeridiem = 'AM' | 'PM';
export type TimePickerSize = 'sm' | 'md' | 'lg';
export type TimePickerValue = string | null;

interface TimeParts {
  hour: number;
  minute: number;
  second: number;
}

interface TimeOption {
  value: number;
  label: string;
  disabled: boolean;
}

interface TimeOptionView extends TimeOption {
  selected: boolean;
}

interface TimePickerRenderView {
  canClear: boolean;
  containerClasses: string;
  describedBy: string | null;
  displayHour: string;
  displayMeridiem: TimePickerMeridiem;
  displayMinute: string;
  displaySecond: string;
  errorId: string | null;
  errorMessage: string;
  fieldClasses: string;
  hasValidationIssue: boolean;
  hasValue: boolean;
  helpId: string | null;
  hint: string;
  hintId: string | null;
  hourFormat: TimePickerHourFormat;
  hourOptionViews: TimeOptionView[];
  inputMode: 'text' | 'numeric';
  isDisabled: boolean;
  isInvalid: boolean;
  isReadonly: boolean;
  isRequired: boolean;
  label: string;
  localValidationMessage: string;
  minuteOptionViews: TimeOptionView[];
  panelId: string;
  panelMinWidth: number;
  panelOpen: boolean;
  panelPositions: ConnectedPosition[];
  placeholder: string;
  resolvedInputId: string;
  secondOptionViews: TimeOptionView[];
  shouldFloatLabel: boolean;
  showErrors: boolean;
  showIcon: boolean;
  showNowButton: boolean;
  showSeconds: boolean;
}

@Component({
  selector: 'ui-time-picker',
  standalone: true,
  imports: [UiIconComponent, MatButtonModule, OverlayModule],
  templateUrl: './ui-time-picker.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-time-picker.component.scss'
})
export class UiTimePickerComponent {
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly fallbackInputId = createUiId('ui-time-picker');
  protected readonly hourInput = viewChild<ElementRef<HTMLInputElement>>('hourInput');
  protected readonly minuteInput = viewChild<ElementRef<HTMLInputElement>>('minuteInput');
  protected readonly secondInput = viewChild<ElementRef<HTMLInputElement>>('secondInput');
  protected readonly panel = viewChild<ElementRef<HTMLElement>>('panel');

  control = input.required<Field<TimePickerValue>>();
  label = input<string>('');
  placeholder = input<string>('');
  disabled = input<boolean>(false);
  readonly = input<boolean>(false);
  required = input<boolean>(false);
  floatLabel = input<boolean>(false);
  hint = input<string>('');
  inputId = input<string>('');
  styleClass = input<string>('');
  size = input<TimePickerSize>('md');
  hourFormat = input<TimePickerHourFormat>('12');
  minuteStep = input<number>(1);
  showSeconds = input<boolean>(false);
  secondStep = input<number>(1);
  min = input<string>('');
  max = input<string>('');
  showIcon = input<boolean>(true);
  showClear = input<boolean>(false);
  showNowButton = input<boolean>(true);
  requiredMessage = input<string>('');
  invalidTimeMessage = input<string>('Enter a valid time.');
  timeOutOfRangeMessage = input<string>('Choose a time within the allowed range.');

  valueChange = output<TimePickerValue>();
  onBlur = output<void>();
  onFocus = output<void>();
  onClear = output<void>();
  panelOpenChange = output<boolean>();

  protected readonly panelOpen = signal(false);
  protected readonly panelMinWidth = signal(0);
  protected readonly invalidManualInput = signal(false);
  protected readonly draftHour = signal(9);
  protected readonly draftMinute = signal(0);
  protected readonly draftSecond = signal(0);
  protected readonly draftMeridiem = signal<TimePickerMeridiem>('AM');
  protected readonly pendingDisplayParts = signal<TimeParts | null>(null);
  protected readonly field = computed(() => this.control()());
  protected readonly resolvedInputId = computed(() => this.inputId() || this.fallbackInputId);
  protected readonly panelId = computed(() => `${this.resolvedInputId()}-panel`);
  protected readonly helpId = computed(() => this.localValidationMessage() ? `${this.resolvedInputId()}-help` : null);
  protected readonly value = computed(() => this.field().value() ?? '');
  protected readonly hasValue = computed(() => this.value().trim().length > 0);
  protected readonly canClear = computed(() => this.showClear() && this.hasValue() && !this.isDisabled() && !this.isReadonly());
  protected readonly isRequired = computed(() => this.field().required() || this.required());
  protected readonly isDisabled = computed(() => this.field().disabled() || this.disabled());
  protected readonly isReadonly = computed(() => this.field().readonly() || this.readonly());
  protected readonly showErrors = computed(() => shouldShowErrors(this.field()));
  protected readonly isInvalid = computed(() => this.showErrors() || this.hasValidationIssue());
  protected readonly shouldFloatLabel = computed(() => Boolean(this.label()) || this.floatLabel() || this.hasValue() || this.panelOpen() || Boolean(this.placeholder()));
  protected readonly hintId = computed(() => this.hint() && !this.showErrors() && !this.localValidationMessage() ? `${this.resolvedInputId()}-hint` : null);
  protected readonly errorId = computed(() => this.showErrors() ? `${this.resolvedInputId()}-error` : null);
  protected readonly describedBy = computed(() => [this.hintId(), this.errorId(), this.helpId()].filter(Boolean).join(' ') || null);
  protected readonly containerClasses = computed(() => `ui-time-picker-wrapper ${this.wrapperClasses()}`);
  protected readonly fieldClasses = computed(() => ['tp-field', this.styleClass()].filter(Boolean).join(' '));
  protected readonly wrapperClasses = computed(() => [
    `ui-time-picker-wrapper--${this.size()}`,
    this.panelOpen() ? 'is-panel-open' : '',
    this.isDisabled() ? 'is-disabled' : '',
    this.isReadonly() ? 'is-readonly' : '',
    this.showSeconds() ? 'has-seconds' : ''
  ].filter(Boolean).join(' '));
  protected readonly inputMode = computed(() => this.hourFormat() === '12' ? 'text' : 'numeric');
  protected readonly minParts = computed(() => this.parseTime(this.min()));
  protected readonly maxParts = computed(() => this.parseTime(this.max()));
  protected readonly parsedValue = computed(() => this.parseTime(this.value()));
  protected readonly displayParts = computed(() => this.pendingDisplayParts() ?? this.parsedValue());
  protected readonly displayHour = computed(() => {
    const parts = this.displayParts();
    if (!parts) {
      return '';
    }
    return this.hourFormat() === '12' ? this.pad(parts.hour % 12 || 12) : this.pad(parts.hour);
  });
  protected readonly displayMinute = computed(() => {
    const parts = this.displayParts();
    return parts ? this.pad(parts.minute) : '';
  });
  protected readonly displaySecond = computed(() => {
    const parts = this.displayParts();
    return parts ? this.pad(parts.second) : '';
  });
  protected readonly displayMeridiem = computed<TimePickerMeridiem>(() => {
    const parts = this.displayParts();
    return parts ? parts.hour >= 12 ? 'PM' : 'AM' : this.draftMeridiem();
  });
  protected readonly hourOptions = computed<TimeOption[]>(() => {
    const values = this.hourFormat() === '12' ? this.range(1, 12) : this.range(0, 23);
    return values.map(value => ({
      value,
      label: this.hourFormat() === '12' ? String(value) : this.pad(value),
      disabled: this.isHourDisabled(value)
    }));
  });
  protected readonly hourOptionViews = computed<TimeOptionView[]>(() => {
    const selectedHour = this.draftHour();
    return this.hourOptions().map(option => ({
      ...option,
      selected: option.value === selectedHour && !option.disabled
    }));
  });
  protected readonly minuteOptions = computed<TimeOption[]>(() => this.rangeByStep(this.minuteStep()).map(value => ({
    value,
    label: this.pad(value),
    disabled: this.isMinuteDisabled(value)
  })));
  protected readonly minuteOptionViews = computed<TimeOptionView[]>(() => {
    const selectedMinute = this.draftMinute();
    return this.minuteOptions().map(option => ({
      ...option,
      selected: option.value === selectedMinute && !option.disabled
    }));
  });
  protected readonly secondOptions = computed<TimeOption[]>(() => this.rangeByStep(this.secondStep()).map(value => ({
    value,
    label: this.pad(value),
    disabled: this.isSecondDisabled(value)
  })));
  protected readonly secondOptionViews = computed<TimeOptionView[]>(() => {
    const selectedSecond = this.draftSecond();
    return this.secondOptions().map(option => ({
      ...option,
      selected: option.value === selectedSecond && !option.disabled
    }));
  });
  protected readonly draftSummary = computed(() => this.formatParts(this.draftParts()));
  protected readonly draftWithinRange = computed(() => this.isWithinRange(this.draftParts()));
  protected readonly manualValueWithinRange = computed(() => {
    const value = this.value();
    if (!value) {
      return true;
    }
    const parsed = this.parseTime(value);
    return Boolean(parsed && this.isWithinRange(parsed));
  });
  protected readonly hasValidationIssue = computed(() => this.invalidManualInput() || !this.manualValueWithinRange() || !this.draftWithinRange());
  protected readonly localValidationMessage = computed(() => {
    if (this.invalidManualInput()) {
      return this.invalidTimeMessage();
    }
    if (!this.manualValueWithinRange() || !this.draftWithinRange()) {
      return this.timeOutOfRangeMessage();
    }
    return '';
  });
  protected readonly errorMessage = computed(() => fieldErrorMessage(this.field(), {
    requiredMessage: this.requiredMessage()
  }));
  protected readonly timePickerView = computed<TimePickerRenderView>(() => ({
    canClear: this.canClear(),
    containerClasses: this.containerClasses(),
    describedBy: this.describedBy(),
    displayHour: this.displayHour(),
    displayMeridiem: this.displayMeridiem(),
    displayMinute: this.displayMinute(),
    displaySecond: this.displaySecond(),
    errorId: this.errorId(),
    errorMessage: this.errorMessage(),
    fieldClasses: this.fieldClasses(),
    hasValidationIssue: this.hasValidationIssue(),
    hasValue: this.hasValue(),
    helpId: this.helpId(),
    hint: this.hint(),
    hintId: this.hintId(),
    hourFormat: this.hourFormat(),
    hourOptionViews: this.hourOptionViews(),
    inputMode: this.inputMode(),
    isDisabled: this.isDisabled(),
    isInvalid: this.isInvalid(),
    isReadonly: this.isReadonly(),
    isRequired: this.isRequired(),
    label: this.label(),
    localValidationMessage: this.localValidationMessage(),
    minuteOptionViews: this.minuteOptionViews(),
    panelId: this.panelId(),
    panelMinWidth: this.panelMinWidth(),
    panelOpen: this.panelOpen(),
    panelPositions: this.panelPositions,
    placeholder: this.placeholder(),
    resolvedInputId: this.resolvedInputId(),
    secondOptionViews: this.secondOptionViews(),
    shouldFloatLabel: this.shouldFloatLabel(),
    showErrors: this.showErrors(),
    showIcon: this.showIcon(),
    showNowButton: this.showNowButton(),
    showSeconds: this.showSeconds()
  }));
  protected readonly panelPositions: ConnectedPosition[] = [
    { originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: 4 },
    { originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -4 },
    { originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top', offsetY: 4 },
    { originX: 'end', originY: 'top', overlayX: 'end', overlayY: 'bottom', offsetY: -4 }
  ];

  @HostListener('document:pointerdown', ['$event'])
  onDocumentPointerDown(event: PointerEvent): void {
    if (this.panelOpen() && !this.containsInteractionPath(event)) {
      this.closePanel();
    }
  }

  @HostListener('document:keydown.escape', ['$event'])
  onDocumentEscape(event: Event): void {
    if (this.panelOpen()) {
      event.preventDefault();
      this.closePanel();
    }
  }

  handleFocus(): void {
    this.onFocus.emit();
    if (!this.isDisabled() && !this.isReadonly()) {
      this.openPanel();
    }
  }

  handleBlur(event: FocusEvent): void {
    this.field().markAsTouched();
    const nextTarget = event.relatedTarget;
    if (nextTarget instanceof Node && this.containsInteractionTarget(nextTarget)) {
      this.onBlur.emit();
      return;
    }

    this.closePanel();
    this.onBlur.emit();
  }

  handleBeforeInput(event: Event): void {
    if (this.isDisabled() || this.isReadonly()) {
      event.preventDefault();
    }
  }

  handleSegmentInput(event: Event, part: 'hour' | 'minute' | 'second'): void {
    const inputElement = uiInputElement(event);
    if (!inputElement) {
      return;
    }
    if (this.isDisabled() || this.isReadonly()) {
      this.syncNativeInputValue(this.value());
      return;
    }

    const numericValue = inputElement.value.replace(/\D/g, '').slice(0, 2);
    inputElement.value = numericValue;
    if (!this.hasNativeSegmentInput() || numericValue.length === 2) {
      this.commitNativeSegments();
    } else {
      this.invalidManualInput.set(false);
    }

    if (numericValue.length === 2) {
      if (part === 'hour') {
        this.minuteInput()?.nativeElement.focus();
      } else if (part === 'minute' && this.showSeconds()) {
        this.secondInput()?.nativeElement.focus();
      }
    }
  }

  handleSegmentKeydown(event: KeyboardEvent, part: 'hour' | 'minute' | 'second'): void {
    if (event.key === 'Enter') {
      event.preventDefault();
      this.applyDraft();
      return;
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault();
      this.stepDraft(part, 1);
      this.commitValue(this.draftSummary());
      return;
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.stepDraft(part, -1);
      this.commitValue(this.draftSummary());
    }
  }

  handleSegmentKeyup(): void {
    if (!this.hasPartialNativeSegment()) {
      this.commitNativeSegments();
    }
  }

  togglePanel(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (this.isDisabled() || this.isReadonly()) {
      return;
    }

    if (this.panelOpen()) {
      this.closePanel();
      return;
    }

    this.openPanel();
  }

  openPanel(): void {
    if (this.isDisabled() || this.isReadonly()) {
      return;
    }

    this.syncDraftFromValue();
    this.updatePanelMinWidth();
    this.panelOpen.set(true);
    this.panelOpenChange.emit(true);
  }

  closePanel(): void {
    if (!this.panelOpen()) {
      return;
    }

    this.commitNativeSegments();
    this.panelOpen.set(false);
    this.panelOpenChange.emit(false);
  }

  stepDraft(part: 'hour' | 'minute' | 'second', direction: -1 | 1): void {
    this.invalidManualInput.set(false);
    if (part === 'hour') {
      this.draftHour.set(this.stepWithinOptions(this.hourOptions(), this.draftHour(), direction));
      return;
    }
    if (part === 'second') {
      this.draftSecond.set(this.stepWithinOptions(this.secondOptions(), this.draftSecond(), direction));
      return;
    }
    this.draftMinute.set(this.stepWithinOptions(this.minuteOptions(), this.draftMinute(), direction));
  }

  applyDraft(event?: MouseEvent): void {
    event?.preventDefault();
    event?.stopPropagation();
    if (this.isDisabled() || this.isReadonly() || !this.draftWithinRange()) {
      return;
    }

    this.commitValue(this.draftSummary());
    this.panelOpen.set(false);
    this.panelOpenChange.emit(false);
  }

  setNow(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (this.isDisabled() || this.isReadonly()) {
      return;
    }

    const now = new Date();
    const parts = { hour: now.getHours(), minute: this.snapToStep(now.getMinutes(), this.minuteStep()), second: this.showSeconds() ? this.snapToStep(now.getSeconds(), this.secondStep()) : 0 };
    if (!this.isWithinRange(parts)) {
      return;
    }

    this.syncDraftFromParts(parts);
    this.commitValue(this.formatParts(parts));
  }

  clearValue(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (this.isDisabled() || this.isReadonly()) {
      return;
    }

    this.invalidManualInput.set(false);
    this.commitValue(null);
    this.onClear.emit();
  }

  toggleMeridiem(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (this.isDisabled() || this.isReadonly() || this.hourFormat() !== '12') {
      return;
    }

    this.draftMeridiem.set(this.draftMeridiem() === 'AM' ? 'PM' : 'AM');
    this.commitValue(this.draftSummary());
  }

  selectHour(option: TimeOption, event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (option.disabled) {
      return;
    }
    this.invalidManualInput.set(false);
    this.draftHour.set(option.value);
  }

  selectMinute(option: TimeOption, event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (option.disabled) {
      return;
    }
    this.invalidManualInput.set(false);
    this.draftMinute.set(option.value);
  }

  selectSecond(option: TimeOption, event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (option.disabled) {
      return;
    }
    this.invalidManualInput.set(false);
    this.draftSecond.set(option.value);
  }

  private normalizeManualValue(): void {
    const value = this.value();
    if (!value) {
      this.invalidManualInput.set(false);
      this.pendingDisplayParts.set(null);
      return;
    }

    const parsed = this.parseTime(value);
    if (!parsed) {
      this.invalidManualInput.set(true);
      return;
    }

    this.invalidManualInput.set(false);
    this.pendingDisplayParts.set(null);
    this.syncDraftFromParts(parsed);
    if (this.isWithinRange(parsed)) {
      this.commitValue(this.formatParts(parsed), false);
    }
  }

  private commitValue(value: TimePickerValue, markDirty = true): void {
    this.field().value.set(value);
    this.pendingDisplayParts.set(null);
    this.syncNativeInputValue(value);
    if (markDirty) {
      this.field().markAsDirty();
    }
    this.valueChange.emit(value);
  }

  private syncNativeInputValue(value: TimePickerValue): void {
    const parts = value ? this.parseTime(value) : null;
    const hourElement = this.hourInput()?.nativeElement;
    const minuteElement = this.minuteInput()?.nativeElement;
    const secondElement = this.secondInput()?.nativeElement;
    if (hourElement) {
      hourElement.value = parts ? this.hourFormat() === '12' ? this.pad(parts.hour % 12 || 12) : this.pad(parts.hour) : '';
    }
    if (minuteElement) {
      minuteElement.value = parts ? this.pad(parts.minute) : '';
    }
    if (secondElement) {
      secondElement.value = parts ? this.pad(parts.second) : '';
    }
  }

  private nativePartsFromInputs(): TimeParts | null {
    const hourValue = this.hourInput()?.nativeElement.value.trim() ?? '';
    const minuteValue = this.minuteInput()?.nativeElement.value.trim() ?? '';
    const secondValue = this.secondInput()?.nativeElement.value.trim() ?? '';
    if (!hourValue) {
      return null;
    }

    const rawHour = Number(hourValue);
    const rawMinute = Number(minuteValue || '0');
    const rawSecond = Number(secondValue || '0');
    const maxHour = this.hourFormat() === '12' ? 12 : 23;
    const minHour = this.hourFormat() === '12' ? 1 : 0;
    if (!Number.isInteger(rawHour) || rawHour < minHour || rawHour > maxHour) {
      return null;
    }
    if (!Number.isInteger(rawMinute) || rawMinute < 0 || rawMinute > 59) {
      return null;
    }
    if (!Number.isInteger(rawSecond) || rawSecond < 0 || rawSecond > 59) {
      return null;
    }

    let hour = rawHour;
    if (this.hourFormat() === '12') {
      hour %= 12;
      if (this.draftMeridiem() === 'PM') {
        hour += 12;
      }
    }

    return { hour, minute: rawMinute, second: this.showSeconds() ? rawSecond : 0 };
  }

  private commitNativeSegments(): void {
    if (!this.hasNativeSegmentInput()) {
      this.invalidManualInput.set(false);
      this.commitValue(null);
      return;
    }

    const nativeParts = this.nativePartsFromInputs();
    if (!nativeParts) {
      this.invalidManualInput.set(true);
      return;
    }

    this.invalidManualInput.set(false);
    this.syncDraftFromParts(nativeParts);
    this.pendingDisplayParts.set(this.isWithinRange(nativeParts) ? null : nativeParts);
    if (this.isWithinRange(nativeParts)) {
      this.commitValue(this.formatParts(nativeParts));
    }
  }

  private hasNativeSegmentInput(): boolean {
    return [
      this.hourInput()?.nativeElement.value,
      this.minuteInput()?.nativeElement.value,
      this.secondInput()?.nativeElement.value
    ].some(value => Boolean(value?.trim()));
  }

  private hasPartialNativeSegment(): boolean {
    return [
      this.hourInput()?.nativeElement.value,
      this.minuteInput()?.nativeElement.value,
      this.secondInput()?.nativeElement.value
    ].some(value => {
      const length = value?.trim().length ?? 0;
      return length > 0 && length < 2;
    });
  }

  private containsInteractionTarget(target: Node): boolean {
    return this.host.nativeElement.contains(target) || Boolean(this.panel()?.nativeElement.contains(target));
  }

  private containsInteractionPath(event: Event): boolean {
    const host = this.host.nativeElement;
    const panel = this.panel()?.nativeElement;

    return event.composedPath().some(target =>
      target === host ||
      target === panel ||
      (target instanceof Node && (host.contains(target) || Boolean(panel?.contains(target))))
    );
  }

  private updatePanelMinWidth(): void {
    const triggerWidth = this.host.nativeElement.getBoundingClientRect().width;
    const contentWidth = this.showSeconds() ? 272 : 224;
    this.panelMinWidth.set(Math.max(triggerWidth, contentWidth));
  }

  private syncDraftFromValue(): void {
    const parsed = this.parsedValue();
    if (parsed) {
      this.syncDraftFromParts(parsed);
      return;
    }

    const now = new Date();
    this.syncDraftFromParts({
      hour: now.getHours(),
      minute: this.snapToStep(now.getMinutes(), this.minuteStep()),
      second: this.showSeconds() ? this.snapToStep(now.getSeconds(), this.secondStep()) : 0
    });
  }

  private syncDraftFromParts(parts: TimeParts): void {
    if (this.hourFormat() === '12') {
      this.draftMeridiem.set(parts.hour >= 12 ? 'PM' : 'AM');
      this.draftHour.set(parts.hour % 12 || 12);
    } else {
      this.draftHour.set(parts.hour);
    }

    this.draftMinute.set(this.snapToStep(parts.minute, this.minuteStep()));
    this.draftSecond.set(this.showSeconds() ? this.snapToStep(parts.second, this.secondStep()) : 0);
  }

  private draftParts(): TimeParts {
    let hour = this.draftHour();
    if (this.hourFormat() === '12') {
      hour %= 12;
      if (this.draftMeridiem() === 'PM') {
        hour += 12;
      }
    }
    return { hour, minute: this.draftMinute(), second: this.showSeconds() ? this.draftSecond() : 0 };
  }

  private parseTime(value: string): TimeParts | null {
    const normalized = value.trim().toUpperCase();
    if (!normalized) {
      return null;
    }

    const match = normalized.match(/^(\d{1,2})(?::(\d{1,2}))?(?::(\d{1,2}))?\s*(AM|PM)?$/);
    if (!match) {
      return null;
    }

    const rawHour = Number(match[1]);
    const minute = Number(match[2] ?? '0');
    const second = Number(match[3] ?? '0');
    const meridiem = match[4] as TimePickerMeridiem | undefined;

    if (!Number.isInteger(rawHour) || !Number.isInteger(minute) || !Number.isInteger(second) || minute < 0 || minute > 59 || second < 0 || second > 59) {
      return null;
    }

    let hour = rawHour;
    if (meridiem || this.hourFormat() === '12') {
      if (rawHour < 1 || rawHour > 12) {
        return null;
      }
      hour = rawHour % 12;
      if ((meridiem ?? this.draftMeridiem()) === 'PM') {
        hour += 12;
      }
    } else if (rawHour > 23) {
      return null;
    }

    return { hour, minute, second: this.showSeconds() ? second : 0 };
  }

  private formatParts(parts: TimeParts): string {
    const minute = this.pad(parts.minute);
    const second = this.showSeconds() ? `:${this.pad(parts.second)}` : '';
    if (this.hourFormat() === '24') {
      return `${this.pad(parts.hour)}:${minute}${second}`;
    }

    const displayHour = parts.hour % 12 || 12;
    const meridiem: TimePickerMeridiem = parts.hour >= 12 ? 'PM' : 'AM';
    return `${displayHour}:${minute}${second} ${meridiem}`;
  }

  private isWithinRange(parts: TimeParts): boolean {
    const valueSeconds = this.toSeconds(parts);
    const min = this.minParts();
    const max = this.maxParts();
    const afterMin = !min || valueSeconds >= this.toSeconds(min);
    const beforeMax = !max || valueSeconds <= this.toSeconds(max);
    return afterMin && beforeMax;
  }

  private isHourDisabled(hour: number): boolean {
    const start = this.toAbsoluteHour(hour);
    const first = { hour: start, minute: 0, second: 0 };
    const last = { hour: start, minute: 59, second: 59 };
    const min = this.minParts();
    const max = this.maxParts();
    return Boolean((min && this.toSeconds(last) < this.toSeconds(min)) || (max && this.toSeconds(first) > this.toSeconds(max)));
  }

  private isMinuteDisabled(minute: number): boolean {
    const parts = { ...this.draftParts(), minute, second: 0 };
    return !this.isWithinRange(parts);
  }

  private isSecondDisabled(second: number): boolean {
    const parts = { ...this.draftParts(), second };
    return !this.isWithinRange(parts);
  }

  private toAbsoluteHour(hour: number): number {
    if (this.hourFormat() === '24') {
      return hour;
    }
    let absoluteHour = hour % 12;
    if (this.draftMeridiem() === 'PM') {
      absoluteHour += 12;
    }
    return absoluteHour;
  }

  private toSeconds(parts: TimeParts): number {
    return (parts.hour * 3600) + (parts.minute * 60) + parts.second;
  }

  private range(start: number, end: number): number[] {
    return Array.from({ length: end - start + 1 }, (_, index) => start + index);
  }

  private rangeByStep(stepInput: number): number[] {
    const step = this.normalizedStep(stepInput);
    return Array.from({ length: Math.ceil(60 / step) }, (_, index) => Math.min(index * step, 59));
  }

  private normalizedStep(stepInput: number): number {
    const step = Math.round(stepInput);
    return Math.min(Math.max(step || 1, 1), 60);
  }

  private snapToStep(value: number, stepInput: number): number {
    const step = this.normalizedStep(stepInput);
    const snapped = Math.round(value / step) * step;
    return Math.min(Math.max(snapped, 0), 59);
  }

  private stepWithinOptions(options: TimeOption[], current: number, direction: -1 | 1): number {
    const enabledOptions = options.filter(option => !option.disabled);
    if (!enabledOptions.length) {
      return current;
    }

    const currentIndex = Math.max(0, enabledOptions.findIndex(option => option.value === current));
    const nextIndex = (currentIndex + direction + enabledOptions.length) % enabledOptions.length;
    return enabledOptions[nextIndex]?.value ?? current;
  }

  private pad(value: number): string {
    return String(value).padStart(2, '0');
  }
}
