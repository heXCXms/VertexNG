import {
	ChangeDetectionStrategy,
	Component,
	computed,
	ElementRef,
	inject,
	input,
	OnDestroy,
	output,
	Renderer2,
	signal,
	viewChild,
	ViewEncapsulation,
} from '@angular/core';
import { Field } from '@angular/forms/signals';
import { fieldErrorMessage, shouldShowErrors } from '../shared/signal-field-control';

const DEFAULT_COLOR = '#000000ff';
const FULL_PERCENT = 100;
const HUE_MAX = 360;
const HEX_ALPHA_MAX = 255;
const COLOR_AREA_WIDTH = 216;
const COLOR_AREA_HEIGHT = 130;
const COLOR_AREA_MAX_X = 215;
const COLOR_AREA_MAX_Y = 129;
const COLOR_AREA_POINTER_OFFSET = 6;
const PRIMARY_POINTER_BUTTON = 0;
const PRIMARY_POINTER_BUTTONS = 1;
const HEX_COLOR_PATTERN = /^#[0-9a-f]{6}([0-9a-f]{2})?$/i;
const HEX_COLOR_WITHOUT_ALPHA_PATTERN = /^#[0-9a-f]{6}$/i;
const HEX_COLOR_WITH_ALPHA_PATTERN = /^#[0-9a-f]{8}$/i;

interface ColorPickerState {
	baseHex: string;
	alpha: number;
	hue: number;
	saturation: number;
	value: number;
}

interface RgbColor {
	red: number;
	green: number;
	blue: number;
}

type ActiveColorPickerTrack = 'canvas' | 'hue' | 'alpha';
type DocumentListenerCleanup = () => void;

@Component({
	selector: 'ui-color-picker',
	standalone: true,

	templateUrl: './ui-color-picker.component.html',
	styleUrl: './ui-color-picker.component.scss',
	encapsulation: ViewEncapsulation.None,
	changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiColorPickerComponent implements OnDestroy {
	private readonly hostElement = inject<ElementRef<HTMLElement>>(ElementRef);
	private readonly renderer = inject(Renderer2);
	private documentListenerCleanups: DocumentListenerCleanup[] = [];

	readonly colorCanvas = viewChild<ElementRef<HTMLCanvasElement>>('colorCanvas');

	readonly control = input.required<Field<string>>();
	readonly label = input('');
	readonly disabled = input(false);
	readonly isDisabled = input(false);
	readonly readonly = input(false);
	readonly required = input(false);
	readonly hint = input('');
	readonly requiredMessage = input('');
	readonly showValue = input(true);
	readonly okLabel = input('OK');
	readonly alphaEnabledInput = input(false, { alias: 'alpha' });
	readonly isAlphaEnabled = input(false);
	readonly alphaMode = computed(() => this.alphaEnabledInput() || this.isAlphaEnabled());

	readonly colorChanged = output<string>();
	readonly valueChange = output<string>();
	readonly onBlur = output<void>();
	readonly onFocus = output<void>();

	readonly field = computed(() => this.control()());
	readonly isRequired = computed(() => this.required() || this.field().required());
	readonly showErrors = computed(() => shouldShowErrors(this.field()));
	readonly errorMessage = computed(() => fieldErrorMessage(this.field(), { requiredMessage: this.requiredMessage() }));

	readonly isOpen = signal(false);
	readonly committedColor = signal('');
	readonly activeTrack = signal<ActiveColorPickerTrack | undefined>(undefined);
	readonly savedState = signal<ColorPickerState | undefined>(undefined);

	readonly baseHex = signal('#000000');
	readonly alpha = signal(1);
	readonly hue = signal(0);
	readonly saturation = signal(0);
	readonly value = signal(0);

	readonly resolvedColor = computed(() => this.committedColor() || this.normalizeColor(this.field().value()));
	readonly resolvedBaseColor = computed(() => this.resolvedColor().slice(0, 7));
	readonly draftColorWithAlpha = computed(
		() => `${this.baseHex()}${this.toHex(Math.round(this.alpha() * HEX_ALPHA_MAX))}`,
	);
	readonly draftColor = computed(() => (this.alphaMode() ? this.draftColorWithAlpha() : this.baseHex()));
	readonly alphaBackground = computed(() => `linear-gradient(to right, transparent, ${this.baseHex()})`);
	readonly ringLeft = computed(() =>
		this.clamp(
			(this.saturation() / FULL_PERCENT) * COLOR_AREA_MAX_X,
			COLOR_AREA_POINTER_OFFSET,
			COLOR_AREA_WIDTH - COLOR_AREA_POINTER_OFFSET,
		),
	);
	readonly ringTop = computed(() =>
		this.clamp(
			COLOR_AREA_HEIGHT - (this.value() / FULL_PERCENT) * COLOR_AREA_HEIGHT,
			COLOR_AREA_POINTER_OFFSET,
			COLOR_AREA_HEIGHT - COLOR_AREA_POINTER_OFFSET,
		),
	);
	readonly hueThumbLeft = computed(() => this.getTrackThumbLeft((this.hue() / HUE_MAX) * COLOR_AREA_WIDTH));
	readonly alphaThumbLeft = computed(() => this.getTrackThumbLeft(this.alpha() * COLOR_AREA_WIDTH));
	readonly canInteract = computed(() => !this.disabled() && !this.isDisabled() && !this.readonly() && !this.field().disabled() && !this.field().readonly());

	openPicker(): void {
		if (!this.canInteract()) {
			return;
		}

		const controlColor = this.normalizeColor(this.field().value());
		this.committedColor.set(controlColor);
		this.setStateFromHex(controlColor);
		this.backupState();
		this.isOpen.set(true);
		this.onFocus.emit();
		this.listenToDocumentEvents();
		requestAnimationFrame(() => this.drawCanvas());
	}

	applyColor(event?: Event): void {
		event?.stopPropagation();
		this.commitColor(this.draftColor());
		this.backupState();
		this.closePanel();
	}

	applyColorOnEnter(event: Event): void {
		if (!this.isOpen()) {
			return;
		}

		event.preventDefault();
		this.applyColor(event);
	}

	closeFromEscape(event: Event): void {
		if (!this.isOpen()) {
			return;
		}

		event.preventDefault();
		event.stopPropagation();
		this.restoreSavedState();
		this.closePanel();
	}

	updateDraftFromHex(event: Event): void {
		const inputElement = event.target as HTMLInputElement;
		let color = inputElement.value.trim().toLowerCase();

		if (color && !color.startsWith('#')) {
			color = `#${color}`;
		}

		if (!color.match(HEX_COLOR_PATTERN)) {
			return;
		}

		this.setStateFromHex(color);
		this.drawCanvas();
	}

	startCanvasSelection(event: MouseEvent): void {
		if (!this.isPrimaryPointerButton(event)) {
			return;
		}

		event.preventDefault();
		this.activeTrack.set('canvas');
		this.moveActiveTrack(event);
	}

	startHueSelection(event: MouseEvent): void {
		if (!this.isPrimaryPointerButton(event)) {
			return;
		}

		event.preventDefault();
		this.activeTrack.set('hue');
		this.moveActiveTrack(event);
	}

	startAlphaSelection(event: MouseEvent): void {
		if (!this.isPrimaryPointerButton(event)) {
			return;
		}

		event.preventDefault();
		this.activeTrack.set('alpha');
		this.moveActiveTrack(event);
	}

	moveActiveTrack(event: MouseEvent): void {
		const activeTrack = this.activeTrack();

		if (!activeTrack || !this.isOpen()) {
			return;
		}

		if (!this.isPrimaryPointerPressed(event)) {
			this.clearActiveTrack();
			return;
		}

		switch (activeTrack) {
			case 'canvas':
				this.updateCanvasSelection(event);
				return;
			case 'hue':
				this.updateHueSelection(event);
				return;
			case 'alpha':
				this.updateAlphaSelection(event);
		}
	}

	clearActiveTrack(): void {
		this.activeTrack.set(undefined);
	}

	preventPickerContextMenu(event: MouseEvent): void {
		event.preventDefault();
		this.clearActiveTrack();
	}

	closeFromOutsideMouseDown(event: MouseEvent): void {
		if (!this.isOpen() || this.hostElement.nativeElement.contains(event.target as Node)) {
			return;
		}

		if (this.activeTrack()) {
			return;
		}

		this.restoreSavedState();
		this.closePanel();
	}

	ngOnDestroy(): void {
		this.removeDocumentListeners();
	}

	private closePanel(): void {
		const wasOpen = this.isOpen();
		this.clearActiveTrack();
		this.isOpen.set(false);
		this.removeDocumentListeners();
		if (wasOpen) {
			this.onBlur.emit();
		}
	}

	private listenToDocumentEvents(): void {
		if (this.documentListenerCleanups.length) {
			return;
		}

		this.documentListenerCleanups = [
			this.renderer.listen('document', 'mousedown', (event: MouseEvent) => this.closeFromOutsideMouseDown(event)),
			this.renderer.listen('document', 'mousemove', (event: MouseEvent) => this.moveActiveTrack(event)),
			this.renderer.listen('document', 'mouseup', () => this.clearActiveTrack()),
			this.renderer.listen('document', 'keydown', (event: KeyboardEvent) => this.handleDocumentKeydown(event)),
		];
	}

	private removeDocumentListeners(): void {
		this.documentListenerCleanups.forEach((cleanup) => cleanup());
		this.documentListenerCleanups = [];
	}

	private handleDocumentKeydown(event: KeyboardEvent): void {
		if (event.key === 'Enter') {
			this.applyColorOnEnter(event);
			return;
		}

		if (event.key === 'Escape') {
			this.closeFromEscape(event);
		}
	}

	private backupState(): void {
		this.savedState.set(this.getCurrentState());
	}

	private isPrimaryPointerButton(event: MouseEvent): boolean {
		return event.button === PRIMARY_POINTER_BUTTON;
	}

	private isPrimaryPointerPressed(event: MouseEvent): boolean {
		return (event.buttons & PRIMARY_POINTER_BUTTONS) === PRIMARY_POINTER_BUTTONS;
	}

	private commitColor(color: string): void {
		const normalizedColor = this.alphaMode()
			? this.normalizeColor(color)
			: this.normalizeColor(color).slice(0, 7);

		const field = this.field();
		field.value.set(normalizedColor);
		field.markAsDirty();
		field.markAsTouched();
		this.committedColor.set(normalizedColor);
		this.colorChanged.emit(normalizedColor);
		this.valueChange.emit(normalizedColor);
	}

	private restoreSavedState(): void {
		const savedState = this.savedState();

		if (!savedState) {
			return;
		}

		this.setState(savedState);
	}

	private getCurrentState(): ColorPickerState {
		return {
			baseHex: this.baseHex(),
			alpha: this.alpha(),
			hue: this.hue(),
			saturation: this.saturation(),
			value: this.value(),
		};
	}

	private setState(state: ColorPickerState): void {
		this.baseHex.set(state.baseHex);
		this.alpha.set(state.alpha);
		this.hue.set(state.hue);
		this.saturation.set(state.saturation);
		this.value.set(state.value);
	}

	private updateCanvasSelection(event: MouseEvent): void {
		const canvasElement = this.colorCanvas()?.nativeElement;

		if (!canvasElement) {
			return;
		}

		const rect = canvasElement.getBoundingClientRect();
		const x = this.clamp(event.clientX - rect.left, 0, COLOR_AREA_MAX_X);
		const y = this.clamp(event.clientY - rect.top, 0, COLOR_AREA_MAX_Y);

		this.saturation.set(Math.round((x / COLOR_AREA_MAX_X) * FULL_PERCENT));
		this.value.set(Math.round(((COLOR_AREA_HEIGHT - y) / COLOR_AREA_HEIGHT) * FULL_PERCENT));
		this.updateBaseHexFromHsv();
	}

	private updateHueSelection(event: MouseEvent): void {
		const hueTrack = event.currentTarget instanceof HTMLElement ? event.currentTarget : this.findTrackElement('hue');
		const rect = hueTrack?.getBoundingClientRect();

		if (!rect) {
			return;
		}

		const x = this.clamp(event.clientX - rect.left, 0, COLOR_AREA_WIDTH);
		this.hue.set(this.clamp(Math.round((x / COLOR_AREA_WIDTH) * HUE_MAX), 0, HUE_MAX - 1));
		this.drawCanvas();
		this.updateBaseHexFromHsv();
	}

	private updateAlphaSelection(event: MouseEvent): void {
		const alphaTrack = event.currentTarget instanceof HTMLElement ? event.currentTarget : this.findTrackElement('alpha');
		const rect = alphaTrack?.getBoundingClientRect();

		if (!rect) {
			return;
		}

		const x = this.clamp(event.clientX - rect.left, 0, rect.width);
		this.alpha.set(Number((x / rect.width).toFixed(2)));
	}

	private findTrackElement(track: 'hue' | 'alpha'): HTMLElement | undefined {
		return this.hostElement.nativeElement.querySelector<HTMLElement>(`.ui-color-picker-${track}`);
	}

	private drawCanvas(): void {
		const canvasElement = this.colorCanvas()?.nativeElement;
		const context = canvasElement?.getContext('2d');

		if (!canvasElement || !context) {
			return;
		}

		context.fillStyle = `hsl(${this.hue()}, 100%, 50%)`;
		context.fillRect(0, 0, COLOR_AREA_WIDTH, COLOR_AREA_HEIGHT);

		const whiteGradient = context.createLinearGradient(0, 0, COLOR_AREA_WIDTH, 0);
		whiteGradient.addColorStop(0, 'white');
		whiteGradient.addColorStop(1, 'transparent');
		context.fillStyle = whiteGradient;
		context.fillRect(0, 0, COLOR_AREA_WIDTH, COLOR_AREA_HEIGHT);

		const blackGradient = context.createLinearGradient(0, 0, 0, COLOR_AREA_HEIGHT);
		blackGradient.addColorStop(0, 'transparent');
		blackGradient.addColorStop(1, 'black');
		context.fillStyle = blackGradient;
		context.fillRect(0, 0, COLOR_AREA_WIDTH, COLOR_AREA_HEIGHT);
	}

	private updateBaseHexFromHsv(): void {
		const rgb = this.hsvToRgb(this.hue(), this.saturation(), this.value());

		this.baseHex.set(`#${this.toHex(rgb.red)}${this.toHex(rgb.green)}${this.toHex(rgb.blue)}`);
	}

	private hsvToRgb(hue: number, saturationPercent: number, valuePercent: number): RgbColor {
		const saturation = saturationPercent / FULL_PERCENT;
		const value = valuePercent / FULL_PERCENT;
		const chroma = value * saturation;
		const hueSection = hue / 60;
		const secondLargest = chroma * (1 - Math.abs((hueSection % 2) - 1));
		const match = value - chroma;
		let rgb: RgbColor = { red: 0, green: 0, blue: 0 };

		if (hue < 60) {
			rgb = { red: chroma, green: secondLargest, blue: 0 };
		} else if (hue < 120) {
			rgb = { red: secondLargest, green: chroma, blue: 0 };
		} else if (hue < 180) {
			rgb = { red: 0, green: chroma, blue: secondLargest };
		} else if (hue < 240) {
			rgb = { red: 0, green: secondLargest, blue: chroma };
		} else if (hue < 300) {
			rgb = { red: secondLargest, green: 0, blue: chroma };
		} else {
			rgb = { red: chroma, green: 0, blue: secondLargest };
		}

		return {
			red: Math.round((rgb.red + match) * HEX_ALPHA_MAX),
			green: Math.round((rgb.green + match) * HEX_ALPHA_MAX),
			blue: Math.round((rgb.blue + match) * HEX_ALPHA_MAX),
		};
	}

	private setStateFromHex(color: string): void {
		const normalizedColor = this.normalizeColor(color);
		const baseHex = normalizedColor.slice(0, 7);
		const rgb = this.hexToRgb(baseHex);
		const red = rgb.red / HEX_ALPHA_MAX;
		const green = rgb.green / HEX_ALPHA_MAX;
		const blue = rgb.blue / HEX_ALPHA_MAX;
		const max = Math.max(red, green, blue);
		const min = Math.min(red, green, blue);
		const delta = max - min;

		this.baseHex.set(baseHex);
		this.alpha.set(this.getAlphaFromHex(normalizedColor));
		this.hue.set(this.getHueFromRgb(red, green, blue, max, delta));
		this.saturation.set(max === 0 ? 0 : Math.round((delta / max) * FULL_PERCENT));
		this.value.set(Math.round(max * FULL_PERCENT));
	}

	private normalizeColor(color: string | null | undefined): string {
		const normalizedColor = color?.trim().toLowerCase();

		if (normalizedColor?.match(HEX_COLOR_WITHOUT_ALPHA_PATTERN)) {
			return `${normalizedColor}ff`;
		}

		return normalizedColor?.match(HEX_COLOR_WITH_ALPHA_PATTERN) ? normalizedColor : DEFAULT_COLOR;
	}

	private getAlphaFromHex(color: string): number {
		return color.length === 9 ? Number((parseInt(color.slice(7, 9), 16) / HEX_ALPHA_MAX).toFixed(2)) : 1;
	}

	private getHueFromRgb(red: number, green: number, blue: number, max: number, delta: number): number {
		if (!delta) {
			return this.hue();
		}

		if (max === red) {
			return this.clamp(Math.round(((green - blue) / delta + (green < blue ? 6 : 0)) * 60), 0, HUE_MAX - 1);
		}

		if (max === green) {
			return this.clamp(Math.round(((blue - red) / delta + 2) * 60), 0, HUE_MAX - 1);
		}

		return this.clamp(Math.round(((red - green) / delta + 4) * 60), 0, HUE_MAX - 1);
	}

	private hexToRgb(color: string): RgbColor {
		const normalizedColor = color.replace('#', '');

		return {
			red: parseInt(normalizedColor.slice(0, 2), 16),
			green: parseInt(normalizedColor.slice(2, 4), 16),
			blue: parseInt(normalizedColor.slice(4, 6), 16),
		};
	}

	private toHex(value: number): string {
		return this.clamp(value, 0, HEX_ALPHA_MAX).toString(16).padStart(2, '0');
	}

	private clamp(value: number, min: number, max: number): number {
		return Math.min(Math.max(Math.round(value), min), max);
	}

	private getTrackThumbLeft(value: number): number {
		return this.clamp(value, 5, COLOR_AREA_WIDTH - 5);
	}
}
