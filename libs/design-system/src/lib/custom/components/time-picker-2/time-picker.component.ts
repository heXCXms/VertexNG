import { CommonModule } from '@angular/common';
import {
	AfterViewInit,
	Component,
	DestroyRef,
	ElementRef,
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
	hour = new FormControl<string>(undefined, { validators: [Validators.required, Validators.pattern(/^\d{1,2}$/)] });
	minutes = new FormControl<string>(undefined, { validators: [Validators.required, Validators.pattern(/^\d{1,2}$/)] });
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

@Component({
	selector: 'lib-time-picker, lib-custom-time-picker',
	standalone: true,
	imports: [CommonModule, ReactiveFormsModule, MatMenuModule],
	templateUrl: './time-picker.component.html',
	styleUrls: ['./time-picker.component.scss'],
})
export class TimePickerComponent implements OnInit, AfterViewInit {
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

	timer: ReturnType<typeof setTimeout>;
	timer2: ReturnType<typeof setTimeout>;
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

	private setupEffects(): void {
		let previousResetControl = this.resetControl();
		let previousUpdatedValue = this.updatedValue();
		let previousMin = this.min();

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
			if (min && min !== previousMin) {
				this.valueChangeMethods();
				this.addValidationForEndDate();
			}
			previousMin = min;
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
			this.timeForm.disable();
			this.timeForm.updateValueAndValidity();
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
			this.updateTime();
		}
	}

	getTime(time: string) {
		return this.parseTime(time) ? this.to24HourTime(time) : time;
	}

	isFocus(state: boolean) {
		this.isFocused.set(state);
		this.isDirty.set(true);
	}

	convertToHoursAndMinutes(time: string): { hour: string; minutes: string; ampm: Meridian } {
		const parsed = this.parseTime(time);
		if (!parsed) return { hour: '', minutes: '', ampm: 'AM' };
		const ampm: Meridian = parsed.hour >= 12 ? 'PM' : 'AM';
		const hour = this.is12HourFormat() ? parsed.hour % 12 || 12 : parsed.hour;
		return { hour: this.getConcatTime(hour), minutes: this.getConcatTime(parsed.minutes), ampm };
	}

	onTimeChange() {
		if (this.timer2) {
			clearTimeout(this.timer2);
		}
		this.timer2 = setTimeout(() => {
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
	}

	focusTimeInput(event: MouseEvent): void {
		if (this.control().disabled) {
			return;
		}
		const target = event.target as HTMLElement;
		if (target.closest('input, button')) {
			return;
		}
		const input = this.timeForm.controls.hour.value ? this.minuteInput()?.nativeElement : this.hourInput()?.nativeElement;
		input?.focus();
		input?.select();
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
			const minuteInput = this.minuteInput()?.nativeElement;
			minuteInput?.focus();
			minuteInput?.setSelectionRange(minuteInput.value.length, minuteInput.value.length);
		}
		this.updateTime();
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
		this.addDefaultMinutes();
		if (markAsTouched) {
			this.control()?.markAsTouched();
			this.addValidationForEndDate();
		}
	}

	addDefaultMinutes() {
		clearTimeout(this.timer);
		this.timer = setTimeout(() => {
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
		if (this.handleBackspaceNavigation(event, type, input)) {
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

		if (event.key === 'ArrowUp') {
			event.preventDefault();
			if (type === 'hour') hour.setValue(this.getConcatTime(Math.min(currentValue + 1, this.maxHour())));
			if (type === 'minute') minutes.setValue(this.getConcatTime(Math.min(currentValue + 1, 59)));
			if (type === 'ampmToggle' && this.is12HourFormat()) ampm.setValue('AM');
			if (event.isTrusted) this.onTimeChange();
		} else if (event.key === 'ArrowDown') {
			event.preventDefault();
			if (type === 'hour') hour.setValue(this.getConcatTime(Math.max(currentValue - 1, this.minHour())));
			if (type === 'minute') {
				minutes.setValue(this.getConcatTime(Math.max(currentValue - 1, +hour.value === this.minHour() ? this.minMinutes() : 0)));
			}
			if (type === 'ampmToggle' && this.is12HourFormat()) ampm.setValue('PM');
			if (event.isTrusted) this.onTimeChange();
		}
		this.updateTime();
	}

	private handleBackspaceNavigation(event: KeyboardEvent, type: TimeSegment, input: HTMLInputElement): boolean {
		if (type !== 'minute' || event.key !== 'Backspace' || input.value) {
			return false;
		}
		event.preventDefault();
		const hourInput = this.hourInput()?.nativeElement;
		hourInput?.focus();
		hourInput?.select();
		return true;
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
		if (!formattedTime) return;
		this.setControlValue(formattedTime);
		if (!updateControl) {
			this.valueChangeMethods();
		}
	}

	setControlValue(value: string) {
		if (this.emitIfDiff() && value === this.control().value) return;
		this.control().setValue(value);
		this.onTimeChange();
		this.updateControlValueAndValidity();
		this.addValidationForEndDate();
		this.refreshMenuOptions();
	}

	updateControlValueAndValidity() {
		if (this.isDirty()) {
			this.control().markAsTouched();
			this.control().markAsDirty();
			this.control().updateValueAndValidity();
		}
	}

	setMinMax() {
		if (!this.min()) return;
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
		event.stopPropagation();
		event.preventDefault();
	}

	selectMinute(option: TimePickerOption) {
		if (this.control().disabled || option.disabled) {
			return;
		}
		this.isDirty.set(true);
		this.updateControlValueAndValidity();
		this.timeForm.controls.minutes.setValue(option.label);
		this.onBlur(this.minuteInput()?.nativeElement);
		this.updateTime();
		this.refreshMenuOptions();
		this.closeMenu();
	}

	valueChangeMethods() {
		this.setMinMax();
	}

	private getFormattedControlTime(): string {
		const { hour, minutes, ampm } = this.timeForm?.value;
		if (!hour || minutes === undefined || minutes === null) return '';
		const time = this.is12HourFormat() ? `${hour}:${minutes} ${ampm}` : `${hour}:${minutes}`;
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
		return !this.isWithinRange(this.formatCandidateTime(hour, this.currentMinute(), this.currentMeridian()));
	}

	private isMinuteDisabled(minute: number): boolean {
		return !this.isWithinRange(this.formatCandidateTime(this.currentHour(), minute, this.currentMeridian()));
	}

	private currentHour(): number {
		const hour = Number(this.timeForm.value.hour);
		if (Number.isFinite(hour) && hour >= 0) return hour;
		return this.is12HourFormat() ? 12 : 0;
	}

	private currentMinute(): number {
		const minute = Number(this.timeForm.value.minutes);
		return Number.isFinite(minute) && minute >= 0 ? minute : 0;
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
			return this.isRequired() && (!hour || !minutes) ? { required: true } : null;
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

	private parseTime(time: string): { hour: number; minutes: number } | null {
		const match = String(time ?? '').trim().match(/^(\d{1,2})(?::(\d{1,2}))?\s*(AM|PM)?$/i);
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
		return parsed ? `${this.getConcatTime(parsed.hour)}:${this.getConcatTime(this.hoursOnly() ? 0 : parsed.minutes)}` : '';
	}

	private normalize12HourTime(time: string): string {
		const parsed = this.parseTime(time);
		if (!parsed) return '';
		const ampm: Meridian = parsed.hour >= 12 ? 'PM' : 'AM';
		const hour = parsed.hour % 12 || 12;
		return this.hoursOnly()
			? `${this.getConcatTime(hour)} ${ampm}`
			: `${this.getConcatTime(hour)}:${this.getConcatTime(parsed.minutes)} ${ampm}`;
	}

	private toMinutes(time: string): number | null {
		const parsed = this.parseTime(time);
		return parsed ? parsed.hour * 60 + (this.hoursOnly() ? 0 : parsed.minutes) : null;
	}
}
