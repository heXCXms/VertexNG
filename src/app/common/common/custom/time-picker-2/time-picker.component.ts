import { CommonModule } from '@angular/common';
import { AfterViewInit, Component, ElementRef, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges, ViewChild } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';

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

@Component({
	selector: 'lib-time-picker, lib-custom-time-picker',
	standalone: true,
	imports: [CommonModule, ReactiveFormsModule],
	templateUrl: './time-picker.component.html',
	styleUrls: ['./time-picker.component.scss'],
})
export class TimePickerComponent implements OnInit, OnChanges, AfterViewInit {
	@Input() label: string = '';
	@Input() isRequired: boolean = false;
	@Input() resetControl: boolean = false;
	@Input() requiredErrorMessage: string;
	@Input() pickerName: string = '';
	@Input() appearance: 'outline' | 'fill' = 'outline';
	@Input() emitIfDiff: boolean = false;
	@Input() sameDateValidation: boolean = false;
	@Input() min: string;
	@Input() max: string;
	@Input() updatedValue: string;
	@Input() classField: string;
	@Input() classInput: string;
	@Input() isInline = false;
	@Input() isClearHidden = false;
	@Input() isLabel = true;
	@Input() hideLabelOnFocus = false;
	@Input() size: InputTimePickerSize = 'lg';
	@Input() hoursOnly = false;
	@Input() isIconPrimary = false;
	@Input() labelBGDarker = false;
	@Input() isSimple = false;
	@Input() isHorizontalPaddingReset = false;
	@Input() placeholderText = ' ';
	@Input() isTextSmall = false;

	is24Hour = true;
	showClockIconMenu = true;

	@Input() set placeholder(value: string) {
		this.placeholderText = value;
	}

	@Input() set is12HourFormat(value: boolean | undefined) {
		this.is24Hour = !value;
	}

	@Input() set showClockIcon(value: boolean) {
		this.showClockIconMenu = value;
	}

	_control = new FormControl<string>('');
	@Input() set control(abstractControl: AbstractControl) {
		this._control = abstractControl as FormControl;
	}

	@ViewChild('hourInput') hourInput: ElementRef<HTMLInputElement>;
	@ViewChild('minuteInput') minuteInput: ElementRef<HTMLInputElement>;
	@ViewChild('ampmButton') ampmButton: ElementRef<HTMLElement>;

	minHour: number = 1;
	maxHour: number = 12;
	minMinutes: number = 0;
	disableAMPMChange: boolean = false;
	fullAccess: boolean = true;
	updatedTime: string;
	isFocused: boolean = false;
	isDirty: boolean = false;
	isMenuOpen = false;
	timer: ReturnType<typeof setTimeout>;
	timer2: ReturnType<typeof setTimeout>;
	timeForm: FormGroup<TimeSelectionFormModel>;
	classes = ['w-fit-content'];
	hours: number[] = Array.from({ length: 12 }, (_, i) => i + 1);
	minutes: number[] = Array.from({ length: 60 }, (_, i) => i);

	@Output() onClose: EventEmitter<string> = new EventEmitter<string>();

	ngOnInit(): void {
		this.initForm();
		this.classes.push(this.classField);
	}

	ngOnChanges(changes: SimpleChanges) {
		if (changes['resetControl'] && !changes['resetControl'].firstChange) {
			this.timeForm?.reset();
			this.timeForm.controls.ampm.setValue('AM');
			this.timeForm.updateValueAndValidity();
			this.isDirty = false;
			this.disableAMPMChange = false;
		}
		if (changes['updatedValue'] && !changes['updatedValue'].firstChange) {
			this.setTimeInputs(changes['updatedValue']?.currentValue);
			this.addPadStart();
		}
		if (changes['min'] && !changes['min'].firstChange && changes['min'].currentValue) {
			this.valueChangeMethods();
			this.addValidationForEndDate();
		}
	}

	ngAfterViewInit() {
		this.addPadStart();
	}

	initForm() {
		this.timeForm = new FormGroup(new TimeSelectionFormModel());
		if (this._control.disabled) {
			this.timeForm.disable();
			this.timeForm.updateValueAndValidity();
		}
		this.setTimeInputs();
		this.addValidationForEndDate();
	}

	addPadStart() {
		if (this.isFocused) return;
		this.onBlur(this.hourInput?.nativeElement, false);
		this.onBlur(this.minuteInput?.nativeElement, false);
	}

	addValidationForEndDate() {
		const validators: ValidatorFn[] = [this.timeRequireValidator()];
		if (this.isRequired || this._control.hasValidator(Validators.required)) {
			validators.push(Validators.required);
		}
		if (this.min || this.max) {
			validators.push(this.timeRangeValidator());
		}
		this._control.setValidators(validators);
		this._control.updateValueAndValidity({ emitEvent: false });
	}

	setTimeInputs(time?: string) {
		if ((time || this._control?.value) && this.timeForm && !this.isFocused) {
			const controlTime = this.getTime(time || this._control?.value);
			const { hour, minutes, ampm } = this.convertToHoursAndMinutes(controlTime);
			this.timeForm.patchValue({ hour, minutes, ampm }, { emitEvent: false });
			this.updateTime();
		}
	}

	getTime(time: string) {
		return this.parseTime(time) ? this.to24HourTime(time) : time;
	}

	isFocus(state: boolean) {
		this.isFocused = state;
		this.isDirty = true;
	}

	convertToHoursAndMinutes(time: string): { hour: string; minutes: string; ampm: 'AM' | 'PM' } {
		const parsed = this.parseTime(time);
		if (!parsed) return { hour: '', minutes: '', ampm: 'AM' };
		const ampm = parsed.hour >= 12 ? 'PM' : 'AM';
		const hour = parsed.hour % 12 || 12;
		return { hour: this.getConcatTime(hour), minutes: this.getConcatTime(parsed.minutes), ampm };
	}

	onTimeChange() {
		if (this.timer2) {
			clearTimeout(this.timer2);
		}
		this.timer2 = setTimeout(() => {
			if (this.isDirty) {
				this.onClose.emit(this._control.value);
			}
			this.updateControlValueAndValidity();
		}, 100);
	}

	toggleTime(btnClick: Event) {
		if (this._control.disabled) {
			btnClick.preventDefault();
			return;
		}
		const { ampm } = this.timeForm.controls;
		ampm.patchValue(ampm.value === 'AM' ? 'PM' : 'AM');
		this.isDirty = true;
		this.setMinMax();
		this.updateControlValueAndValidity();
		this.addValidationForEndDate();
		this.updateTime();
	}

	toggleMenu(event: Event) {
		event.stopPropagation();
		if (!this._control.disabled) {
			this.isMenuOpen = !this.isMenuOpen;
		}
	}

	onHourInput(event: Event) {
		if (this._control.disabled) {
			event.preventDefault();
			return;
		}
		const input = event.target as HTMLInputElement;
		const value = input.value ? input.value.replace(/\D/g, '') : undefined;
		input.value = value ?? '';
		if (this.isFocused && input.value.length === 2) {
			input.select();
		}
		this.setMaxHour();
		const updatedValue = value && +value > this.maxHour ? Math.min(Math.max(+value, 1), this.maxHour).toString() : undefined;
		this.timeForm.controls.hour.setValue(updatedValue ? updatedValue : value);
		if (event.isTrusted) {
			this.onTimeChange();
		}
		if (value?.length === 2) {
			this.minuteInput?.nativeElement?.focus();
			this.minuteInput?.nativeElement?.select();
		}
		this.updateTime();
	}

	onMinuteInput(event: Event) {
		if (this._control.disabled) {
			event.preventDefault();
			return;
		}
		const input = event.target as HTMLInputElement;
		const value = input.value ? input.value.replace(/\D/g, '') : undefined;
		input.value = value ?? '';
		const updatedValue = value && +value > 59 ? Math.min(Math.max(+value, 0), 59).toString() : undefined;
		if (this.isFocused && input?.value?.length === 2) {
			input.select();
		}
		this.timeForm.controls.minutes.setValue(updatedValue ? updatedValue : value);
		if (event.isTrusted) {
			this.onTimeChange();
		}
		if (this.timeForm.controls.hour.value?.length === 2 && value?.length === 2) {
			input.blur();
			this.ampmButton?.nativeElement.querySelector('button')?.focus();
		}
		this.updateTime();
	}

	onBlur(event: EventTarget | HTMLInputElement, markAsTouched: boolean = true, isHour: boolean = false) {
		if (this._control.disabled) {
			return;
		}
		const input = event as HTMLInputElement;
		if (!input || document?.activeElement === input) return;
		if (input?.value && input.value?.length < 2) {
			input.value = input.value.padStart(2, '0');
		}
		if (isHour && (input.value === '0' || input.value === '00')) {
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
			this._control?.markAsTouched();
			this.addValidationForEndDate();
		}
	}

	addDefaultMinutes() {
		clearTimeout(this.timer);
		this.timer = setTimeout(() => {
			const minuteInput = this.minuteInput?.nativeElement;
			if (minuteInput && !minuteInput.value && this.timeForm.value?.hour && !this.isFocused) {
				this.timeForm.controls?.minutes.setValue('00');
				minuteInput.value = minuteInput.value.padStart(2, '0');
				this.updateTime();
			}
			if (!this.isFocused && !this.isSameTime()) {
				this.onTimeChange();
			}
		}, 50);
	}

	isSameTime() {
		const { hour, minutes, ampm } = this.timeForm?.value;
		if (!hour || !minutes) return false;
		const time12Hour = `${hour}:${minutes} ${ampm}`;
		const formattedTime = this.is24Hour ? this.to24HourTime(time12Hour) : this.normalize12HourTime(time12Hour);
		return formattedTime === this._control.value;
	}

	onKeyDown(event: KeyboardEvent, type: 'hour' | 'minute' | 'ampmToggle') {
		if (this._control.disabled) {
			event.preventDefault();
			return;
		}
		const input = event.target as HTMLInputElement;
		const allowedKeys = ['Backspace', 'ArrowLeft', 'ArrowRight', 'Delete', 'Tab'];
		const key = event.key;

		if (!allowedKeys.includes(key) && !/^[0-9]$/.test(key) && key !== 'ArrowUp' && key !== 'ArrowDown') {
			event.preventDefault();
		}

		const newVal = this.min ? (type === 'hour' ? this.minHour : this.minMinutes) : type === 'hour' ? 1 : 0;
		const currentValue = parseInt(input?.value ? input?.value : (newVal - 1).toString(), 10);
		const { hour, minutes, ampm } = this.timeForm.controls;
		this.setMaxHour();

		if (event.key === 'ArrowUp') {
			event.preventDefault();
			if (type === 'hour') hour.setValue(this.getConcatTime(Math.min(currentValue + 1, this.maxHour)));
			if (type === 'minute') minutes.setValue(this.getConcatTime(Math.min(currentValue + 1, 59)));
			if (type === 'ampmToggle') ampm.setValue('AM');
			if (event.isTrusted) this.onTimeChange();
		} else if (event.key === 'ArrowDown') {
			event.preventDefault();
			if (type === 'hour') hour.setValue(this.getConcatTime(Math.max(currentValue - 1, this.minHour)));
			if (type === 'minute') {
				minutes.setValue(this.getConcatTime(Math.max(currentValue - 1, +hour.value === this.minHour ? this.minMinutes : 0)));
			}
			if (type === 'ampmToggle') ampm.setValue('PM');
			if (event.isTrusted) this.onTimeChange();
		}
		this.updateTime();
	}

	getConcatTime(time: number): string {
		return time < 10 ? `0${time}` : time.toString();
	}

	setMaxHour() {
		this.maxHour = 12;
		if (!this.min) return;
		const { ampm, hour } = this.convertToHoursAndMinutes(this.min);
		const currentMeridian = this.timeForm.value.ampm;
		this.maxHour = ampm === currentMeridian ? 11 : 12;
		this.maxHour = +hour > 11 ? 12 : this.maxHour;
	}

	updateTime(updateControl: boolean = false) {
		const { hour, minutes, ampm } = this.timeForm?.value;
		if (!hour || minutes === undefined || minutes === null || !ampm) return;

		const time12Hour = `${hour}:${minutes} ${ampm}`;
		if (!this.parseTime(time12Hour)) return;

		const formattedTime = this.is24Hour ? this.to24HourTime(time12Hour) : this.normalize12HourTime(time12Hour);
		if (+hour >= 0 && +minutes >= 0) {
			this.setControlValue(formattedTime);
		}
		if (!updateControl) {
			this.valueChangeMethods();
		}
	}

	setControlValue(value: string) {
		if (this.emitIfDiff && value === this._control.value) return;
		this._control.setValue(value);
		this.onTimeChange();
		this.updateControlValueAndValidity();
		this.addValidationForEndDate();
	}

	updateControlValueAndValidity() {
		if (this.isDirty) {
			this._control.markAsTouched();
			this._control.markAsDirty();
			this._control.updateValueAndValidity();
		}
	}

	setMinMax() {
		if (this.min) {
			const { hour, minutes, ampm } = this.convertToHoursAndMinutes(this.min);
			this.disableAMPMChange = ampm === 'PM';
			if (this.disableAMPMChange) {
				this.timeForm.controls.ampm.setValue('PM');
				this.updateTime(true);
			}
			this.fullAccess = ampm !== this.timeForm.value.ampm || +hour > 11;
			this.minHour = !this.fullAccess ? +hour : 1;
			this.minMinutes = !this.fullAccess ? +minutes : 0;
			this.setMaxHour();
		}
	}

	selectHour(hour: number, event: MouseEvent) {
		if (this._control.disabled) {
			event.preventDefault();
			return;
		}
		this.isDirty = true;
		this.updateControlValueAndValidity();
		this.timeForm.controls.hour.setValue(this.getConcatTime(hour));
		this.onBlur(this.hourInput?.nativeElement);
		this.updateTime();
		event.stopPropagation();
		event.preventDefault();
	}

	selectMinute(minute: number) {
		if (this._control.disabled) {
			return;
		}
		this.isDirty = true;
		this.updateControlValueAndValidity();
		this.timeForm.controls.minutes.setValue(this.getConcatTime(minute));
		this.onBlur(this.minuteInput?.nativeElement);
		this.updateTime();
	}

	valueChangeMethods() {
		this.setMinMax();
	}

	private timeRequireValidator(): ValidatorFn {
		return (): ValidationErrors | null => {
			const { hour, minutes } = this.timeForm?.value ?? {};
			return this.isRequired && (!hour || !minutes) ? { required: true } : null;
		};
	}

	private timeRangeValidator(): ValidatorFn {
		return (control): ValidationErrors | null => {
			const valueMinutes = this.toMinutes(control.value);
			const minMinutes = this.toMinutes(this.min);
			const maxMinutes = this.toMinutes(this.max);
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
		return parsed ? `${this.getConcatTime(parsed.hour)}:${this.getConcatTime(parsed.minutes)}` : '';
	}

	private normalize12HourTime(time: string): string {
		const parsed = this.parseTime(time);
		if (!parsed) return '';
		const ampm = parsed.hour >= 12 ? 'PM' : 'AM';
		const hour = parsed.hour % 12 || 12;
		return `${this.getConcatTime(hour)}:${this.getConcatTime(parsed.minutes)} ${ampm}`;
	}

	private toMinutes(time: string): number | null {
		const parsed = this.parseTime(time);
		return parsed ? parsed.hour * 60 + parsed.minutes : null;
	}
}
