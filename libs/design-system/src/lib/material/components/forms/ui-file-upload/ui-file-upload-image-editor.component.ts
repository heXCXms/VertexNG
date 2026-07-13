import { UiIconComponent } from '../../data-display/ui-icon/ui-icon.component';
import { A11yModule } from '@angular/cdk/a11y';
import { ChangeDetectionStrategy, Component, ElementRef, OnChanges, OnInit, SimpleChanges, computed, input, output, signal, viewChild } from '@angular/core';
import {
  UiFileUploadCropBox,
  UiFileUploadEditorTool,
  UiFileUploadCropMode,
  UiFileUploadImageEditDraft,
  UiFileUploadImageFilter
} from './ui-file-upload-image-editor.types';
import { uiImageElement, uiInputElement } from '../../shared/dom-event-value';

type UiFileUploadCropAction = 'move' | 'n' | 'e' | 's' | 'w' | 'nw' | 'ne' | 'sw' | 'se';

interface UiFileUploadCropDragState {
  action: UiFileUploadCropAction;
  pointerId: number;
  startX: number;
  startY: number;
  startBox: UiFileUploadCropBox;
  stageRect: DOMRect;
}

@Component({
  selector: 'ui-file-upload-image-editor',
  standalone: true,
  imports: [UiIconComponent, A11yModule],
  templateUrl: './ui-file-upload-image-editor.component.html',
  styleUrl: './ui-file-upload-image-editor.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiFileUploadImageEditorComponent implements OnChanges, OnInit {
  private readonly editorFrameElement = viewChild<ElementRef<HTMLElement>>('editorFrame');
  private readonly cropBoxElement = viewChild<ElementRef<HTMLElement>>('cropBox');

  sourceKey = input.required<string>();
  imageName = input.required<string>();
  imageUrl = input.required<string>();
  titleId = input.required<string>();
  rotation = input<number>(0);
  flipX = input<boolean>(false);
  flipY = input<boolean>(false);
  cropMode = input<UiFileUploadCropMode>('free');
  cropBox = input<UiFileUploadCropBox>({ x: 9, y: 9, width: 82, height: 82 });
  brightness = input<number>(100);
  contrast = input<number>(100);
  saturation = input<number>(100);
  filter = input<UiFileUploadImageFilter>('none');
  disabled = input<boolean>(false);
  readonly = input<boolean>(false);

  cancel = output<void>();
  applyEdit = output<UiFileUploadImageEditDraft>();

  protected readonly editorRotation = signal(0);
  protected readonly editorFlipX = signal(false);
  protected readonly editorFlipY = signal(false);
  protected readonly editorCropMode = signal<UiFileUploadCropMode>('free');
  protected readonly editorCropBox = signal<UiFileUploadCropBox>({ x: 9, y: 9, width: 82, height: 82 });
  protected readonly editorNaturalSize = signal({ width: 0, height: 0 });
  protected readonly activeTool = signal<UiFileUploadEditorTool>('crop');
  protected readonly editorBrightness = signal(100);
  protected readonly editorContrast = signal(100);
  protected readonly editorSaturation = signal(100);
  protected readonly editorFilter = signal<UiFileUploadImageFilter>('none');
  private cropDragState: UiFileUploadCropDragState | null = null;

  protected readonly cropPresets: readonly { mode: UiFileUploadCropMode; label: string; icon: string }[] = [
    { mode: 'original', label: 'Original', icon: 'image' },
    { mode: 'square', label: 'Square', icon: 'stop' },
    { mode: 'wide', label: '16:9', icon: 'window-maximize' },
    { mode: 'portrait', label: '4:5', icon: 'mobile' },
    { mode: 'free', label: 'Free', icon: 'arrows-alt' }
  ];
  protected readonly filters: readonly { value: UiFileUploadImageFilter; label: string }[] = [
    { value: 'none', label: 'Natural' },
    { value: 'mono', label: 'Mono' },
    { value: 'warm', label: 'Warm' },
    { value: 'cool', label: 'Cool' }
  ];

  protected readonly editorCropSummary = computed(() => {
    const box = this.editorCropBox();
    const size = this.editorNaturalSize();
    const pixelSize = size.width && size.height
      ? ` (${Math.max(1, Math.round(size.width * box.width / 100))} x ${Math.max(1, Math.round(size.height * box.height / 100))} px)`
      : '';
    return `${Math.round(box.width)}% x ${Math.round(box.height)}% at ${Math.round(box.x)}%, ${Math.round(box.y)}%${pixelSize}`;
  });
  protected readonly editorImageTransform = computed(() => `scale(${this.editorFlipX() ? -1 : 1}, ${this.editorFlipY() ? -1 : 1}) rotate(${this.editorRotation()}deg)`);
  protected readonly editorImageFilter = computed(() => this.resolveFilter(
    this.editorBrightness(),
    this.editorContrast(),
    this.editorSaturation(),
    this.editorFilter()
  ));
  protected readonly isLocked = computed(() => this.disabled() || this.readonly());

  ngOnInit(): void {
    this.resetFromInputs();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['sourceKey'] && !changes['sourceKey'].firstChange) {
      this.resetFromInputs();
      this.activeTool.set('crop');
      this.cropDragState = null;
    }
  }

  protected close(): void {
    this.cancel.emit();
  }

  protected apply(): void {
    if (this.isLocked()) {
      return;
    }

    this.applyEdit.emit({
      rotation: this.editorRotation(),
      flipX: this.editorFlipX(),
      flipY: this.editorFlipY(),
      crop: this.editorCropMode(),
      cropBox: this.editorCropBox(),
      brightness: this.editorBrightness(),
      contrast: this.editorContrast(),
      saturation: this.editorSaturation(),
      filter: this.editorFilter()
    });
  }

  protected resetFromInputs(): void {
    this.editorRotation.set(this.normalizeRotation(this.rotation()));
    this.editorFlipX.set(this.flipX());
    this.editorFlipY.set(this.flipY());
    this.editorCropMode.set(this.cropMode());
    this.editorCropBox.set(this.normalizeCropBox(this.cropBox()));
    this.editorBrightness.set(this.clamp(this.brightness(), 50, 150));
    this.editorContrast.set(this.clamp(this.contrast(), 50, 150));
    this.editorSaturation.set(this.clamp(this.saturation(), 0, 180));
    this.editorFilter.set(this.filter());
  }

  protected setActiveTool(tool: UiFileUploadEditorTool): void {
    this.activeTool.set(tool);
  }

  protected rotate(delta: number): void {
    if (this.isLocked()) {
      return;
    }

    this.editorRotation.set(this.normalizeRotation(this.editorRotation() + delta));
  }

  protected setRotation(event: Event): void {
    if (this.isLocked()) {
      return;
    }

    const inputElement = uiInputElement(event);
    if (inputElement) {
      this.editorRotation.set(this.normalizeRotation(Number(inputElement.value)));
    }
  }

  protected flip(axis: 'x' | 'y'): void {
    if (this.isLocked()) {
      return;
    }

    if (axis === 'x') {
      this.editorFlipX.update(value => !value);
    } else {
      this.editorFlipY.update(value => !value);
    }
  }

  protected setAdjustment(kind: 'brightness' | 'contrast' | 'saturation', event: Event): void {
    if (this.isLocked()) {
      return;
    }

    const inputElement = uiInputElement(event);
    if (!inputElement) {
      return;
    }

    const value = Number(inputElement.value);
    if (kind === 'brightness') {
      this.editorBrightness.set(this.clamp(value, 50, 150));
    } else if (kind === 'contrast') {
      this.editorContrast.set(this.clamp(value, 50, 150));
    } else {
      this.editorSaturation.set(this.clamp(value, 0, 180));
    }
  }

  protected selectFilter(filter: UiFileUploadImageFilter): void {
    if (this.isLocked()) {
      return;
    }

    this.editorFilter.set(filter);
  }

  protected selectCropPreset(crop: UiFileUploadCropMode): void {
    if (this.isLocked()) {
      return;
    }

    this.editorCropMode.set(crop);

    if (crop === 'original') {
      this.editorCropBox.set({ x: 0, y: 0, width: 100, height: 100 });
      return;
    }

    if (crop === 'free') {
      const current = this.editorCropBox();
      this.editorCropBox.set(this.normalizeCropBox({
        x: current.x,
        y: current.y,
        width: Math.min(current.width, 82),
        height: Math.min(current.height, 82)
      }));
      return;
    }

    this.editorCropBox.set(this.centeredAspectCrop(this.cropAspectRatio(crop)));
  }

  protected handleEditorImageLoad(event: Event): void {
    const image = uiImageElement(event);
    if (!image) {
      return;
    }

    this.editorNaturalSize.set({
      width: image.naturalWidth || 0,
      height: image.naturalHeight || 0
    });
  }

  protected startCropInteraction(event: PointerEvent, action: UiFileUploadCropAction): void {
    if (this.isLocked()) {
      return;
    }

    const cropBox = this.cropBoxElement()?.nativeElement;
    const stage = this.editorFrameElement()?.nativeElement;
    if (!cropBox || !stage) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    if (this.editorCropMode() === 'original') {
      this.editorCropMode.set('free');
    }
    cropBox.setPointerCapture?.(event.pointerId);
    this.cropDragState = {
      action,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startBox: this.editorCropBox(),
      stageRect: stage.getBoundingClientRect()
    };
  }

  protected updateCropInteraction(event: PointerEvent): void {
    const state = this.cropDragState;
    if (!state || state.pointerId !== event.pointerId) {
      return;
    }

    event.preventDefault();
    const deltaX = ((event.clientX - state.startX) / state.stageRect.width) * 100;
    const deltaY = ((event.clientY - state.startY) / state.stageRect.height) * 100;
    this.editorCropBox.set(this.resolveDraggedCropBox(state, deltaX, deltaY));
  }

  protected endCropInteraction(event: PointerEvent): void {
    if (this.cropDragState?.pointerId === event.pointerId) {
      this.cropDragState = null;
    }
  }

  protected handleCropKeydown(event: KeyboardEvent): void {
    if (this.isLocked()) {
      return;
    }

    const keyStep = event.altKey ? 5 : 1;
    const resize = event.shiftKey;
    const current = this.editorCropBox();
    let next: UiFileUploadCropBox | null = null;

    if (resize && (event.key === 'ArrowRight' || event.key === 'ArrowDown')) {
      next = { ...current, width: current.width + keyStep, height: current.height + keyStep };
    } else if (resize && (event.key === 'ArrowLeft' || event.key === 'ArrowUp')) {
      next = { ...current, width: current.width - keyStep, height: current.height - keyStep };
    } else if (event.key === 'ArrowRight') {
      next = { ...current, x: current.x + keyStep };
    } else if (event.key === 'ArrowLeft') {
      next = { ...current, x: current.x - keyStep };
    } else if (event.key === 'ArrowDown') {
      next = { ...current, y: current.y + keyStep };
    } else if (event.key === 'ArrowUp') {
      next = { ...current, y: current.y - keyStep };
    }

    if (!next) {
      return;
    }

    event.preventDefault();
    if (this.editorCropMode() === 'original') {
      this.editorCropMode.set('free');
    }
    this.editorCropBox.set(this.normalizeKeyboardCropBox(next));
  }

  private normalizeRotation(rotation: number): number {
    return ((rotation % 360) + 360) % 360;
  }

  private resolveFilter(brightness: number, contrast: number, saturation: number, filter: UiFileUploadImageFilter): string {
    const base = `brightness(${brightness}%) contrast(${contrast}%) saturate(${saturation}%)`;
    if (filter === 'mono') {
      return `${base} grayscale(1)`;
    }
    if (filter === 'warm') {
      return `${base} sepia(0.18) saturate(1.12)`;
    }
    if (filter === 'cool') {
      return `${base} hue-rotate(12deg) saturate(1.08)`;
    }
    return base;
  }

  private centeredAspectCrop(aspectRatio: number): UiFileUploadCropBox {
    const maxWidth = 82;
    const maxHeight = 82;
    let width = maxWidth;
    let height = width / aspectRatio;

    if (height > maxHeight) {
      height = maxHeight;
      width = height * aspectRatio;
    }

    return this.normalizeCropBox({
      x: (100 - width) / 2,
      y: (100 - height) / 2,
      width,
      height
    });
  }

  private cropAspectRatio(crop: UiFileUploadCropMode): number {
    if (crop === 'square') {
      return 1;
    }

    if (crop === 'portrait') {
      return 4 / 5;
    }

    return 16 / 9;
  }

  private resolveDraggedCropBox(state: UiFileUploadCropDragState, deltaX: number, deltaY: number): UiFileUploadCropBox {
    const start = state.startBox;
    const minSize = 1;

    if (state.action === 'move') {
      return this.normalizeCropBox({
        ...start,
        x: this.clamp(start.x + deltaX, 0, 100 - start.width),
        y: this.clamp(start.y + deltaY, 0, 100 - start.height)
      });
    }

    let x = start.x;
    let y = start.y;
    let width = start.width;
    let height = start.height;

    if (state.action.includes('e')) {
      width = this.clamp(start.width + deltaX, minSize, 100 - start.x);
    }
    if (state.action.includes('s')) {
      height = this.clamp(start.height + deltaY, minSize, 100 - start.y);
    }
    if (state.action.includes('w')) {
      const nextX = this.clamp(start.x + deltaX, 0, start.x + start.width - minSize);
      width = start.width + start.x - nextX;
      x = nextX;
    }
    if (state.action.includes('n')) {
      const nextY = this.clamp(start.y + deltaY, 0, start.y + start.height - minSize);
      height = start.height + start.y - nextY;
      y = nextY;
    }

    const aspectRatio = this.editorCropMode() === 'free' ? null : this.cropAspectRatio(this.editorCropMode());
    if (aspectRatio) {
      const fitted = this.fitAspectResize({ x, y, width, height }, state.action, aspectRatio);
      x = fitted.x;
      y = fitted.y;
      width = fitted.width;
      height = fitted.height;
    }

    return this.normalizeCropBox({ x, y, width, height });
  }

  private fitAspectResize(box: UiFileUploadCropBox, action: UiFileUploadCropAction, aspectRatio: number): UiFileUploadCropBox {
    let width = box.width;
    let height = width / aspectRatio;

    if (height > box.height) {
      height = box.height;
      width = height * aspectRatio;
    }

    let x = action.includes('w') ? box.x + box.width - width : box.x;
    let y = action.includes('n') ? box.y + box.height - height : box.y;

    if (x + width > 100) {
      width = 100 - x;
      height = width / aspectRatio;
    }
    if (y + height > 100) {
      height = 100 - y;
      width = height * aspectRatio;
    }

    return this.normalizeCropBox({ x, y, width, height });
  }

  private normalizeCropBox(box: UiFileUploadCropBox): UiFileUploadCropBox {
    const minSize = 12;
    const width = this.clamp(Number.isFinite(box.width) ? box.width : 100, minSize, 100);
    const height = this.clamp(Number.isFinite(box.height) ? box.height : 100, minSize, 100);

    return {
      x: this.clamp(Number.isFinite(box.x) ? box.x : 0, 0, 100 - width),
      y: this.clamp(Number.isFinite(box.y) ? box.y : 0, 0, 100 - height),
      width,
      height
    };
  }

  private normalizeKeyboardCropBox(box: UiFileUploadCropBox): UiFileUploadCropBox {
    const aspectRatio = this.editorCropMode() === 'free' ? null : this.cropAspectRatio(this.editorCropMode());
    if (!aspectRatio || (box.width === this.editorCropBox().width && box.height === this.editorCropBox().height)) {
      return this.normalizeCropBox(box);
    }

    const width = this.clamp(box.width, 12, 100 - box.x);
    return this.normalizeCropBox({ ...box, width, height: width / aspectRatio });
  }

  private clamp(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
  }
}
