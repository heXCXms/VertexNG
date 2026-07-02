import { CommonModule } from '@angular/common';
import {
	AfterViewInit,
	Component,
	DestroyRef,
	ElementRef,
	OnDestroy,
	OnInit,
	computed,
	effect,
	inject,
	input,
	output,
	signal,
	viewChild,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';

export interface ITimeSelection {
	hour: string | undefined | FormControl<string | undefined>;
	minutes: string | undefined | FormControl<string | undefined>;
	ampm: 'AM' | 'PM' | FormControl<'AM' | 'PM'>;
}

export class TimeSelectionFormModel implements ITimeSelection {
	hour = new FormControl<string | undefined>(undefined, {
		validators: [Validators.required, Validators.pattern(/^\d{1,2}$/)],
	});
	minutes = new FormControl<string | undefined>(undefined, {
		validators: [Validators.required, Validators.pattern(/^\d{1,2}$/)],
	});
	ampm = new FormControl<'AM' | 'PM'>('AM', { validators: [Validators.required] });
}

export type InputTimePickerSize = 'xs' | 'sm' | 'md' | 'lg';
type Meridian = 'AM' | 'PM';
type TimePickerOption = {
	value: number;
	label: string;
	disabled: boolean;
};
type TimeSegment = 'hour' | 'minute' | 'ampmToggle';
type ParsedTime = { hour: number; minutes: number };

@Component({
	selector: 'lib-time-picker, lib-custom-time-picker',
	standalone: true,
	imports: [CommonModule, ReactiveFormsModule, MatMenuModule],
	templateUrl: './time-picker.component.html',
	styleUrls: ['./time-picker.component.scss'],
})
export class TimePickerComponent implements OnInit, AfterViewInit, OnDestroy {
	private readonly destroyRef = inject(DestroyRef);

	label = input('');
	isRequired = input(false);
	resetControl = input(false);
	requiredErrorMessage = input<string>();
	pickerName = input('');
	appearance = input<'outline' | 'fill'>('outline');
	emitIfDiff = input(false);
	sameDateValidation = input(false);
	min = input<string>();
	max = input<string>();
	updatedValue = input<string>();
	classField = input<string>();
	classInput = input<string>();
	isInline = input(false);
	isClearHidden = input(false);
	isLabel = input(true);
	hideLabelOnFocus = input(false);
	size = input<InputTimePickerSize>('lg');
	hoursOnly = input(false);
	isIconPrimary = input(false);
	labelBGDarker = input(false);
	isSimple = input(false);
	isHorizontalPaddingReset = input(false);
	placeholderText = input(' ');
	isTextSmall = input(false);
	is12HourFormat = input(false);
	showClockIcon = input(true);
	control = input<FormControl<string>>(new FormControl<string>(''));

	hourInput = viewChild<ElementRef<HTMLInputElement>>('hourInput');
	minuteInput = viewChild<ElementRef<HTMLInputElement>>('minuteInput');
	ampmButton = viewChild<ElementRef<HTMLElement>>('ampmButton');
	menuTrigger = viewChild<MatMenuTrigger>('menuTrigger');
	hourScrollSection = viewChild<ElementRef<HTMLElement>>('hourScrollSection');
	minuteScrollSection = viewChild<ElementRef<HTMLElement>>('minuteScrollSection');

	minHour = signal(0);
	maxHour = signal(23);
	minMinutes = signal(0);
	disableAMPMChange = signal(false);
	fullAccess = signal(true);
	isFocused = signal(false);
	isDirty = signal(false);
	classes = signal(['w-fit-content']);
	hours = signal<number[]>(this.buildRange(0, 23));
	minutes = signal<number[]>(this.buildRange(0, 59));
	hourOptions = signal<TimePickerOption[]>([]);
	minuteOptions = signal<TimePickerOption[]>([]);
	currentTime = signal(new Date());
	currentTimeDisabled = computed(() => !this.isWithinRange(this.formatDateTime(this.currentTime())));

	private defaultMinutesTimer?: ReturnType<typeof setTimeout>;
	private changeTimer?: ReturnType<typeof setTimeout>;
	private focusTimer?: ReturnType<typeof setTimeout>;
	private scrollTimer?: ReturnType<typeof setTimeout>;
	timeForm: FormGroup<TimeSelectionFormModel> = new FormGroup(new TimeSelectionFormModel());

	onClose = output<string>();

	constructor() {
		this.setupEffects();
		this.setupCurrentTimeClock();
	}

	ngOnInit(): void {
		this.initForm();
		if (this.classField()) {
			this.classes.update((classes) => [...classes, this.classField()]);
		}
	}

	ngAfterViewInit() {
		this.addPadStart();
	}

	ngOnDestroy(): void {
		clearTimeout(this.defaultMinutesTimer);
		clearTimeout(this.changeTimer);
		clearTimeout(this.focusTimer);
		clearTimeout(this.scrollTimer);
	}

	private setupEffects(): void {
		let previousResetControl = this.resetControl();
		let previousUpdatedValue = this.updatedValue();
		let previousMin = this.min();
		let previousMax = this.max();

		effect(() => {
			const resetControl = this.resetControl();
			if (resetControl !== previousResetControl) {
				this.timeForm?.reset();
				this.timeForm.controls.ampm.setValue('AM');
				this.timeForm.updateValueAndValidity();
				this.isDirty.set(false);
				this.disableAMPMChange.set(false);
			}
			previousResetControl = resetControl;
		});

		effect(() => {
			const updatedValue = this.updatedValue();
			if (updatedValue !== previousUpdatedValue) {
				this.setTimeInputs(updatedValue);
				this.addPadStart();
			}
			previousUpdatedValue = updatedValue;
		});

		effect(() => {
			const min = this.min();
			const max = this.max();
			if (min !== previousMin || max !== previousMax) {
				this.valueChangeMethods();
				this.addValidationForEndDate();
			}
			previousMin = min;
			previousMax = max;
		});

		effect(() => {
			const is12HourFormat = this.is12HourFormat();
			this.hours.set(is12HourFormat ? this.buildRange(1, 12) : this.buildRange(0, 23));
			this.minHour.set(is12HourFormat ? 1 : 0);
			this.maxHour.set(is12HourFormat ? 12 : 23);
			this.setTimeInputs();
			this.setMinMax();
			this.refreshMenuOptions();
		});
	}

	private setupCurrentTimeClock(): void {
		const interval = setInterval(() => this.currentTime.set(new Date()), 30000);
		this.destroyRef.onDestroy(() => clearInterval(interval));
	}

	initForm() {
		this.timeForm = new FormGroup(new TimeSelectionFormModel());
		if (this.control().disabled) {
			this.timeForm.disable({ emitEvent: false });
			this.timeForm.updateValueAndValidity({ emitEvent: false });
		}
		this.setTimeInputs();
		this.addValidationForEndDate();
	}

	addPadStart() {
		if (this.isFocused()) return;
		this.onBlur(this.hourInput()?.nativeElement, false);
		this.onBlur(this.minuteInput()?.nativeElement, false);
	}

	addValidationForEndDate() {
		const validators: ValidatorFn[] = [this.timeRequireValidator()];
		if (this.isRequired() || this.control().hasValidator(Validators.required)) {
			validators.push(Validators.required);
		}
		if (this.min() || this.max()) {
			validators.push(this.timeRangeValidator());
		}
		this.control().setValidators(validators);
		this.control().updateValueAndValidity({ emitEvent: false });
	}

	setTimeInputs(time?: string) {
		if ((time || this.control()?.value) && this.timeForm && !this.isFocused()) {
			const controlTime = this.getTime(time || this.control()?.value);
			const { hour, minutes, ampm } = this.convertToHoursAndMinutes(controlTime);
			this.timeForm.patchValue({ hour, minutes, ampm }, { emitEvent: false });
			this.refreshMenuOptions();
		}
	}

	getTime(time: string): string {
		const parsed = this.parseTime(time);
		return parsed ? this.formatTime(parsed.hour, parsed.minutes) : time;
	}

	isFocus(state: boolean) {
		this.isFocused.set(state);
		this.isDirty.set(true);
	}

	handleInputFocusIn(): void {
		this.isFocus(true);
		this.menuTrigger()?.openMenu();
	}

	handleInputFocusOut(event: FocusEvent): void {
		const nextTarget = event.relatedTarget as HTMLElement | null;
		if (this.isTimeInput(nextTarget)) {
			return;
		}
		this.isFocus(false);
		if (nextTarget && !this.isMenuOverlayElement(nextTarget)) {
			this.closeMenu();
		}
	}

	convertToHoursAndMinutes(time: string): { hour: string; minutes: string; ampm: Meridian } {
		const parsed = this.parseTime(time);
		if (!parsed) return { hour: '', minutes: '', ampm: 'AM' };
		const ampm: Meridian = parsed.hour >= 12 ? 'PM' : 'AM';
		const hour = this.is12HourFormat() ? parsed.hour % 12 || 12 : parsed.hour;
		return { hour: this.getConcatTime(hour), minutes: this.getConcatTime(parsed.minutes), ampm };
	}

	onTimeChange() {
		clearTimeout(this.changeTimer);
		this.changeTimer = setTimeout(() => {
			if (this.isDirty()) {
				this.onClose.emit(this.control().value);
			}
			this.updateControlValueAndValidity();
		}, 100);
	}

	toggleTime(btnClick: Event) {
		if (this.control().disabled || !this.is12HourFormat()) {
			btnClick.preventDefault();
			return;
		}
		const { ampm } = this.timeForm.controls;
		ampm.patchValue(ampm.value === 'AM' ? 'PM' : 'AM');
		this.isDirty.set(true);
		this.setMinMax();
		this.updateControlValueAndValidity();
		this.addValidationForEndDate();
		this.updateTime();
	}

	closeMenu(): void {
		this.menuTrigger()?.closeMenu();
	}

	openMenu(): void {
		this.currentTime.set(new Date());
		this.valueChangeMethods();
		this.addValidationForEndDate();
		this.scrollSelectedOptionsIntoView('auto');
	}

	selectCurrentTime(event: MouseEvent): void {
		event.stopPropagation();
		const now = new Date();
		this.currentTime.set(now);
		const time = this.formatDateTime(now);
		if (!this.isWithinRange(time)) {
			return;
		}
		const { hour, minutes, ampm } = this.convertToHoursAndMinutes(time);
		this.isDirty.set(true);
		this.timeForm.patchValue({ hour, minutes, ampm }, { emitEvent: false });
		this.updateTime();
		this.refreshMenuOptions();
		this.scrollSelectedOptionsIntoView();
	}

	openMenuFromControl(event: MouseEvent): void {
		if (this.control().disabled) {
			return;
		}
		const input = this.getInputToFocus(event.target as HTMLElement);
		if (!input) {
			return;
		}
		input.focus();
		this.menuTrigger()?.openMenu();
		clearTimeout(this.focusTimer);
		this.focusTimer = setTimeout(() => input.focus());
	}

	onHourInput(event: Event) {
		if (this.control().disabled) {
			event.preventDefault();
			return;
		}
		const input = event.target as HTMLInputElement;
		const value = input.value ? input.value.replace(/\D/g, '') : undefined;
		input.value = value ?? '';
		if (this.isFocused() && input.value.length === 2) {
			input.select();
		}
		this.setMaxHour();
		const minHour = this.is12HourFormat() ? 1 : 0;
		const updatedValue = value && +value > this.maxHour() ? Math.min(Math.max(+value, minHour), this.maxHour()).toString() : undefined;
		this.timeForm.controls.hour.setValue(updatedValue ? updatedValue : value);
		if (event.isTrusted) {
			this.onTimeChange();
		}
		if (value?.length === 2 && !this.hoursOnly()) {
			this.focusInputAt(this.minuteInput()?.nativeElement, 'end');
		}
		this.updateTime();
		this.scrollSelectedOptionsIntoView();
	}

	onMinuteInput(event: Event) {
		if (this.control().disabled) {
			event.preventDefault();
			return;
		}
		const input = event.target as HTMLInputElement;
		const value = input.value ? input.value.replace(/\D/g, '') : undefined;
		input.value = value ?? '';
		const updatedValue = value && +value > 59 ? Math.min(Math.max(+value, 0), 59).toString() : undefined;
		if (this.isFocused() && input?.value?.length === 2) {
			input.select();
		}
		this.timeForm.controls.minutes.setValue(updatedValue ? updatedValue : value);
		if (event.isTrusted) {
			this.onTimeChange();
		}
		if (this.is12HourFormat() && this.timeForm.controls.hour.value?.length === 2 && value?.length === 2) {
			input.blur();
			this.ampmButton()?.nativeElement.querySelector('button')?.focus();
		}
		this.updateTime();
		this.scrollSelectedOptionsIntoView();
	}

	onBlur(event: EventTarget | HTMLInputElement, markAsTouched: boolean = true, isHour: boolean = false) {
		if (this.control().disabled) {
			return;
		}
		const input = event as HTMLInputElement;
		if (!input || document?.activeElement === input) return;
		if (input?.value && input.value?.length < 2) {
			input.value = input.value.padStart(2, '0');
		}
		if (isHour && this.is12HourFormat() && (input.value === '0' || input.value === '00')) {
			this.timeForm.controls.hour.setValue('12');
			if (!this.timeForm.value.minutes || +this.timeForm.value?.minutes < 1) {
				this.timeForm.controls.minutes.setValue('00');
			}
			this.timeForm.updateValueAndValidity();
			this.addValidationForEndDate();
			this.updateTime();
		}
		this.scheduleDefaultMinutesOnBlur();
		if (markAsTouched) {
			this.control()?.markAsTouched();
			this.addValidationForEndDate();
		}
	}

	scheduleDefaultMinutesOnBlur() {
		clearTimeout(this.defaultMinutesTimer);
		this.defaultMinutesTimer = setTimeout(() => {
			const minuteInput = this.minuteInput()?.nativeElement;
			if (minuteInput && !minuteInput.value && this.timeForm.value?.hour && !this.isFocused()) {
				this.timeForm.controls?.minutes.setValue('00');
				minuteInput.value = minuteInput.value.padStart(2, '0');
				this.updateTime();
			}
			if (!this.isFocused() && !this.isSameTime()) {
				this.onTimeChange();
			}
		}, 50);
	}

	isSameTime() {
		const formattedTime = this.getFormattedControlTime();
		return Boolean(formattedTime) && formattedTime === this.control().value;
	}

	onKeyDown(event: KeyboardEvent, type: TimeSegment) {
		if (this.control().disabled) {
			event.preventDefault();
			return;
		}
		const input = event.target as HTMLInputElement;
		if (this.handleEnterClose(event)) {
			return;
		}
		if (this.handleSegmentTabNavigation(event, type)) {
			return;
		}
		if (this.handleBackspaceNavigation(event, type, input)) {
			return;
		}
		if (this.handleSegmentArrowNavigation(event, type, input)) {
			return;
		}
		const allowedKeys = ['Backspace', 'ArrowLeft', 'ArrowRight', 'Delete', 'Tab'];
		const key = event.key;

		if (!allowedKeys.includes(key) && !/^[0-9]$/.test(key) && key !== 'ArrowUp' && key !== 'ArrowDown') {
			event.preventDefault();
		}

		const newVal = this.min() ? (type === 'hour' ? this.minHour() : this.minMinutes()) : type === 'hour' ? this.minHour() : 0;
		const currentValue = parseInt(input?.value ? input?.value : (newVal - 1).toString(), 10);
		const { hour, minutes, ampm } = this.timeForm.controls;
		this.setMaxHour();
		let shouldScrollSelectedOption = false;

		if (event.key === 'ArrowUp') {
			event.preventDefault();
			shouldScrollSelectedOption = true;
			if (type === 'hour') hour.setValue(this.getConcatTime(Math.min(currentValue + 1, this.maxHour())));
			if (type === 'minute') minutes.setValue(this.getConcatTime(Math.min(currentValue + 1, 59)));
			if (type === 'ampmToggle' && this.is12HourFormat()) ampm.setValue('AM');
			if (event.isTrusted) this.onTimeChange();
		} else if (event.key === 'ArrowDown') {
			event.preventDefault();
			shouldScrollSelectedOption = true;
			if (type === 'hour') hour.setValue(this.getConcatTime(Math.max(currentValue - 1, this.minHour())));
			if (type === 'minute') {
				minutes.setValue(this.getConcatTime(Math.max(currentValue - 1, +hour.value === this.minHour() ? this.minMinutes() : 0)));
			}
			if (type === 'ampmToggle' && this.is12HourFormat()) ampm.setValue('PM');
			if (event.isTrusted) this.onTimeChange();
		}
		this.updateTime();
		if (shouldScrollSelectedOption) {
			this.scrollSelectedOptionsIntoView('auto', type);
		}
	}

	private handleBackspaceNavigation(event: KeyboardEvent, type: TimeSegment, input: HTMLInputElement): boolean {
		if (type !== 'minute' || event.key !== 'Backspace' || input.value) {
			return false;
		}
		event.preventDefault();
		this.focusInputAt(this.hourInput()?.nativeElement, 'end');
		return true;
	}

	private handleEnterClose(event: KeyboardEvent): boolean {
		if (event.key !== 'Enter' || !this.menuTrigger()?.menuOpen) {
			return false;
		}
		event.preventDefault();
		this.closeMenu();
		return true;
	}

	private handleSegmentTabNavigation(event: KeyboardEvent, type: TimeSegment): boolean {
		if (event.key !== 'Tab') {
			return false;
		}
		if (type === 'hour' && !event.shiftKey && !this.hoursOnly()) {
			event.preventDefault();
			event.stopPropagation();
			this.focusInputAt(this.minuteInput()?.nativeElement, 'start');
			return true;
		}
		if (type === 'minute' && event.shiftKey) {
			event.preventDefault();
			event.stopPropagation();
			this.focusInputAt(this.hourInput()?.nativeElement, 'end');
			return true;
		}
		return false;
	}

	private handleSegmentArrowNavigation(event: KeyboardEvent, type: TimeSegment, input: HTMLInputElement): boolean {
		if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') {
			return false;
		}
		if (input.selectionStart !== input.selectionEnd) {
			return false;
		}
		if (type === 'minute' && event.key === 'ArrowLeft' && input.selectionStart === 0) {
			event.preventDefault();
			this.focusInputAt(this.hourInput()?.nativeElement, 'end');
			return true;
		}
		if (type === 'hour' && event.key === 'ArrowRight' && input.selectionStart === input.value.length) {
			event.preventDefault();
			this.focusInputAt(this.minuteInput()?.nativeElement, 'start');
			return true;
		}
		return false;
	}

	getConcatTime(time: number): string {
		return time < 10 ? `0${time}` : time.toString();
	}

	setMaxHour() {
		this.maxHour.set(this.is12HourFormat() ? 12 : 23);
		if (!this.min()) return;
		if (!this.is12HourFormat()) return;
		const { ampm, hour } = this.convertToHoursAndMinutes(this.min());
		const currentMeridian = this.timeForm.value.ampm;
		const maxHour = +hour > 11 ? 12 : ampm === currentMeridian ? 11 : 12;
		this.maxHour.set(maxHour);
	}

	updateTime(updateControl: boolean = false) {
		const formattedTime = this.getFormattedControlTime();
		if (!formattedTime) {
			this.clearStaleControlValue();
			return;
		}
		this.setControlValue(formattedTime);
		if (!updateControl) {
			this.valueChangeMethods();
		}
	}

	setControlValue(value: string) {
		if (this.emitIfDiff() && value === this.control().value) return;
		this.control().setValue(value);
		this.updateControlValueAndValidity();
		this.addValidationForEndDate();
		this.refreshMenuOptions();
		this.onTimeChange();
	}

	updateControlValueAndValidity() {
		if (this.isDirty()) {
			this.control().markAsTouched();
			this.control().markAsDirty();
			this.control().updateValueAndValidity();
		}
	}

	setMinMax() {
		if (!this.min()) {
			this.fullAccess.set(true);
			this.disableAMPMChange.set(false);
			this.minHour.set(this.is12HourFormat() ? 1 : 0);
			this.minMinutes.set(0);
			this.setMaxHour();
			this.refreshMenuOptions();
			return;
		}
		const { hour, minutes, ampm } = this.convertToHoursAndMinutes(this.min());
		if (!this.is12HourFormat()) {
			this.fullAccess.set(false);
			this.disableAMPMChange.set(false);
			this.minHour.set(+hour);
			this.minMinutes.set(+minutes);
			this.setMaxHour();
			this.refreshMenuOptions();
			return;
		}
		this.disableAMPMChange.set(ampm === 'PM');
		if (this.disableAMPMChange()) {
			this.timeForm.controls.ampm.setValue('PM');
			this.updateTime(true);
		}
		this.fullAccess.set(ampm !== this.timeForm.value.ampm || +hour > 11);
		this.minHour.set(!this.fullAccess() ? +hour : 1);
		this.minMinutes.set(!this.fullAccess() ? +minutes : 0);
		this.setMaxHour();
		this.refreshMenuOptions();
	}

	selectHour(option: TimePickerOption, event: MouseEvent) {
		if (this.control().disabled || option.disabled) {
			event.preventDefault();
			return;
		}
		this.isDirty.set(true);
		this.updateControlValueAndValidity();
		this.timeForm.controls.hour.setValue(option.label);
		this.onBlur(this.hourInput()?.nativeElement);
		this.updateTime();
		this.refreshMenuOptions();
		this.scrollSelectedOptionsIntoView();
		event.stopPropagation();
		event.preventDefault();
	}

	selectMinute(option: TimePickerOption) {
		if (this.control().disabled || option.disabled) {
			return;
		}
		this.isDirty.set(true);
		this.updateControlValueAndValidity();
		if (!this.timeForm.controls.hour.value) {
			const hour = this.getDefaultHourForMinuteSelection(option.value);
			if (!hour) {
				return;
			}
			this.timeForm.controls.hour.setValue(hour);
		}
		this.timeForm.controls.minutes.setValue(option.label);
		this.onBlur(this.minuteInput()?.nativeElement);
		this.updateTime();
		this.refreshMenuOptions();
		this.scrollSelectedOptionsIntoView();
	}

	valueChangeMethods() {
		this.setMinMax();
	}

	private getFormattedControlTime(): string {
		const { hour, minutes, ampm } = this.timeForm?.value;
		if (!hour || (!this.hoursOnly() && (minutes === undefined || minutes === null))) return '';
		const selectedMinutes = this.hoursOnly() ? '00' : minutes;
		const time = this.is12HourFormat() ? `${hour}:${selectedMinutes} ${ampm}` : `${hour}:${selectedMinutes}`;
		if (!this.parseTime(time)) return '';
		return this.is12HourFormat() ? this.normalize12HourTime(time) : this.to24HourTime(time);
	}

	private refreshMenuOptions(): void {
		this.hourOptions.set(this.hours().map((value) => this.toOption(value, this.isHourDisabled(value))));
		this.minuteOptions.set(this.minutes().map((value) => this.toOption(value, this.isMinuteDisabled(value))));
	}

	private toOption(value: number, disabled: boolean): TimePickerOption {
		return { value, label: this.getConcatTime(value), disabled };
	}

	private isHourDisabled(hour: number): boolean {
		const firstMinute = 0;
		const lastMinute = this.hoursOnly() ? 0 : 59;
		const hourStartMinutes = this.toMinutes(this.formatCandidateTime(hour, firstMinute, this.currentMeridian()));
		const hourEndMinutes = this.toMinutes(this.formatCandidateTime(hour, lastMinute, this.currentMeridian()));
		const minMinutes = this.toMinutes(this.min());
		const maxMinutes = this.toMinutes(this.max());

		if (hourStartMinutes === null || hourEndMinutes === null) return true;
		if (minMinutes !== null && hourEndMinutes < minMinutes) return true;
		if (maxMinutes !== null && hourStartMinutes > maxMinutes) return true;
		return false;
	}

	private isMinuteDisabled(minute: number): boolean {
		if (!this.timeForm.value.hour) {
			return false;
		}
		return !this.isWithinRange(this.formatCandidateTime(this.currentHour(), minute, this.currentMeridian()));
	}

	private currentHour(): number {
		const hour = Number(this.timeForm.value.hour);
		if (Number.isFinite(hour) && hour >= 0) return hour;
		if (this.min()) {
			const minTime = this.convertToHoursAndMinutes(this.min());
			const minHour = Number(minTime.hour);
			if (Number.isFinite(minHour) && minHour >= 0) return minHour;
		}
		return this.is12HourFormat() ? 12 : 0;
	}

	private currentMeridian(): Meridian {
		return this.timeForm.value.ampm ?? 'AM';
	}

	private formatCandidateTime(hour: number, minutes: number, ampm: Meridian): string {
		return this.is12HourFormat()
			? `${this.getConcatTime(hour)}:${this.getConcatTime(minutes)} ${ampm}`
			: `${this.getConcatTime(hour)}:${this.getConcatTime(minutes)}`;
	}

	private isWithinRange(time: string): boolean {
		const valueMinutes = this.toMinutes(time);
		const minMinutes = this.toMinutes(this.min());
		const maxMinutes = this.toMinutes(this.max());
		if (valueMinutes === null) return false;
		if (minMinutes !== null && valueMinutes < minMinutes) return false;
		if (maxMinutes !== null && valueMinutes > maxMinutes) return false;
		return true;
	}

	private formatDateTime(date: Date): string {
		return `${this.getConcatTime(date.getHours())}:${this.getConcatTime(this.hoursOnly() ? 0 : date.getMinutes())}`;
	}

	private buildRange(start: number, end: number): number[] {
		return Array.from({ length: end - start + 1 }, (_, i) => start + i);
	}

	private timeRequireValidator(): ValidatorFn {
		return (): ValidationErrors | null => {
			const { hour, minutes } = this.timeForm?.value ?? {};
			const isTimeMissing = this.hoursOnly() ? !hour : !hour || !minutes;
			return this.isRequired() && isTimeMissing ? { required: true } : null;
		};
	}

	private timeRangeValidator(): ValidatorFn {
		return (control): ValidationErrors | null => {
			const valueMinutes = this.toMinutes(control.value);
			const minMinutes = this.toMinutes(this.min());
			const maxMinutes = this.toMinutes(this.max());
			if (valueMinutes === null) return null;
			if (minMinutes !== null && valueMinutes < minMinutes) return { invalidEndTimeRange: true };
			if (maxMinutes !== null && valueMinutes > maxMinutes) return { invalidStartTimeRange: true };
			return null;
		};
	}

	private clearStaleControlValue(): void {
		if (!this.isDirty()) {
			return;
		}
		if (this.control().value) {
			this.control().setValue('');
			this.onTimeChange();
		}
		this.updateControlValueAndValidity();
		this.addValidationForEndDate();
		this.refreshMenuOptions();
	}

	private parseTime(time: string): ParsedTime | null {
		const match = String(time ?? '')
			.trim()
			.match(/^(\d{1,2})(?::(\d{1,2}))?(?::\d{1,2})?\s*(AM|PM)?$/i);
		if (!match) return null;
		let hour = Number(match[1]);
		const minutes = Number(match[2] ?? 0);
		const meridian = match[3]?.toUpperCase();
		if (minutes < 0 || minutes > 59) return null;
		if (meridian) {
			if (hour < 1 || hour > 12) return null;
			if (meridian === 'AM') hour = hour === 12 ? 0 : hour;
			if (meridian === 'PM') hour = hour === 12 ? 12 : hour + 12;
		}
		if (hour < 0 || hour > 23) return null;
		return { hour, minutes };
	}

	private to24HourTime(time: string): string {
		const parsed = this.parseTime(time);
		return parsed ? this.formatTime(parsed.hour, parsed.minutes) : '';
	}

	private normalize12HourTime(time: string): string {
		const parsed = this.parseTime(time);
		if (!parsed) return '';
		const ampm: Meridian = parsed.hour >= 12 ? 'PM' : 'AM';
		const hour = parsed.hour % 12 || 12;
		return this.hoursOnly()
			? `${this.getConcatTime(hour)}:00 ${ampm}`
			: `${this.getConcatTime(hour)}:${this.getConcatTime(parsed.minutes)} ${ampm}`;
	}

	private toMinutes(time: string): number | null {
		const parsed = this.parseTime(time);
		return parsed ? parsed.hour * 60 + (this.hoursOnly() ? 0 : parsed.minutes) : null;
	}

	private formatTime(hour: number, minutes: number): string {
		return `${this.getConcatTime(hour)}:${this.getConcatTime(this.hoursOnly() ? 0 : minutes)}`;
	}

	private getInputToFocus(target: HTMLElement): HTMLInputElement | undefined {
		if (target.closest('button')) {
			return undefined;
		}
		if (target instanceof HTMLInputElement) {
			return target;
		}
		return this.timeForm.controls.hour.value && !this.hoursOnly()
			? this.minuteInput()?.nativeElement
			: this.hourInput()?.nativeElement;
	}

	private focusInputAt(input: HTMLInputElement | undefined, position: 'start' | 'end'): void {
		if (!input) {
			return;
		}
		input.focus();
		const cursorPosition = position === 'start' ? 0 : input.value.length;
		input.setSelectionRange(cursorPosition, cursorPosition);
		this.menuTrigger()?.openMenu();
	}

	private isTimeInput(element: HTMLElement | null): boolean {
		return element === this.hourInput()?.nativeElement || element === this.minuteInput()?.nativeElement;
	}

	private isMenuOverlayElement(element: HTMLElement): boolean {
		return Boolean(element.closest('.cdk-overlay-pane'));
	}

	private scrollSelectedOptionsIntoView(behavior: ScrollBehavior = 'smooth', segment?: TimeSegment): void {
		clearTimeout(this.scrollTimer);
		this.scrollTimer = setTimeout(() => {
			if (!segment || segment === 'hour') {
				this.scrollOptionIntoView(
					this.hourScrollSection()?.nativeElement,
					this.hourOptions(),
					Number(this.timeForm.value.hour),
					behavior,
				);
			}
			if (!this.hoursOnly() && (!segment || segment === 'minute')) {
				this.scrollOptionIntoView(
					this.minuteScrollSection()?.nativeElement,
					this.minuteOptions(),
					Number(this.timeForm.value.minutes),
					behavior,
				);
			}
		});
	}

	private scrollOptionIntoView(
		container: HTMLElement | undefined,
		options: TimePickerOption[],
		value: number,
		behavior: ScrollBehavior,
	): void {
		if (!container || !Number.isFinite(value)) {
			return;
		}
		const index = options.findIndex((option) => option.value === value);
		if (index < 0) {
			return;
		}
		container.scrollTo({ top: index * 32, behavior });
	}

	private getDefaultHourForMinuteSelection(minute: number): string | undefined {
		const compatibleHours = this.hourOptions().filter(
			(option) =>
				!option.disabled && this.isWithinRange(this.formatCandidateTime(option.value, minute, this.currentMeridian())),
		);
		if (!this.min()) {
			const currentTimeHour = this.convertToHoursAndMinutes(this.formatDateTime(new Date())).hour;
			const currentHourOption = compatibleHours.find((option) => option.label === currentTimeHour);
			return currentHourOption?.label || compatibleHours[0]?.label;
		}
		return compatibleHours[0]?.label;
	}
}
