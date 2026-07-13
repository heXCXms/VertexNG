import { NgStyle } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  Directive,
  HostBinding,
  computed,
  ElementRef,
  contentChildren,
  effect,
  inject,
  input,
  output,
  signal,
  viewChild
} from '@angular/core';
import { createUiId } from '@vertexng/design-system-types';
import { UiBrowserStorage } from '../../shared/browser-storage';
import { UiPointerDragListeners } from '../../shared/pointer-drag-listeners';

export type SplitterLayout = 'horizontal' | 'vertical';
export type SplitterStateStorage = 'session' | 'local';
export type SplitterStyle = Record<string, string | number | null | undefined>;

export interface SplitterResizeEvent {
  index: number;
  layout: SplitterLayout;
  sizes: number[];
  originalEvent: PointerEvent | KeyboardEvent;
}

interface SplitterHandleView {
  active: boolean;
  controls: string | null;
  index: number;
  label: string;
  valueMax: number;
  valueMin: number;
  orientation: 'horizontal' | 'vertical';
  position: string;
  valueNow: number;
  valueText: string;
}

interface SplitterView {
  ariaLabel: string;
  className: string;
  disabled: boolean;
  gutterSize: string;
  handles: SplitterHandleView[];
  style: SplitterStyle;
}

@Directive({
  selector: '[uiSplitterPanel]',
  standalone: true
})
export class UiSplitterPanelDirective {
  readonly panelId = createUiId('ui-splitter');

  size = input<number | null>(null, { alias: 'uiSplitterPanel' });
  minSize = input<number | null>(null, { alias: 'uiSplitterPanelMinSize' });
  label = input<string>('', { alias: 'uiSplitterPanelLabel' });

  private readonly resolvedSize = signal(0);

  @HostBinding('attr.id') get id(): string {
    return this.panelId;
  }
  @HostBinding('attr.role') readonly role = 'region';
  @HostBinding('attr.aria-label') get ariaLabel(): string | null {
    return this.label() || null;
  }
  @HostBinding('class.ui-splitter-panel') readonly panelClass = true;
  @HostBinding('style.flex-basis') get flexBasis(): string {
    return `${this.resolvedSize()}%`;
  }
  @HostBinding('style.flex-grow') readonly flexGrow = '0';
  @HostBinding('style.flex-shrink') readonly flexShrink = '0';
  @HostBinding('style.min-width') readonly minWidth = '0';
  @HostBinding('style.min-height') readonly minHeight = '0';
  @HostBinding('style.overflow') readonly overflow = 'auto';

  setResolvedSize(size: number): void {
    this.resolvedSize.set(size);
  }
}

@Component({
  selector: 'ui-splitter',
  standalone: true,
  imports: [NgStyle],
  templateUrl: './ui-splitter.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-splitter.component.scss'
})
export class UiSplitterComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly browserStorage = inject(UiBrowserStorage);
  private readonly pointerDragListeners = inject(UiPointerDragListeners);
  private readonly panels = contentChildren(UiSplitterPanelDirective);
  private readonly splitter = viewChild<ElementRef<HTMLElement>>('splitter');
  private resizeState: { index: number; startPosition: number; startSizes: number[] } | null = null;
  private releasePointerListeners?: () => void;

  layout = input<SplitterLayout>('horizontal');
  gutterSize = input<number>(4);
  keyboardStep = input<number>(2);
  keyboardLargeStep = input<number>(10);
  stateKey = input<string>('');
  stateStorage = input<SplitterStateStorage>('session');
  minSizes = input<number[]>([]);
  panelSizes = input<number[]>([]);
  styleClass = input<string>('');
  style = input<SplitterStyle>({});
  ariaLabel = input<string>('Resizable panels');
  disabled = input<boolean>(false);

  resizeStart = output<SplitterResizeEvent>();
  resize = output<SplitterResizeEvent>();
  resizeEnd = output<SplitterResizeEvent>();

  protected readonly sizes = signal<number[]>([]);
  protected readonly activeHandle = signal<number | null>(null);
  protected readonly panelCount = signal(0);
  protected readonly handles = computed(() => Array.from({ length: Math.max(0, this.panelCount() - 1) }, (_, index) => index));
  protected readonly handleViews = computed<SplitterHandleView[]>(() => {
    const panels = this.panelList();
    const sizes = this.sizes();
    const activeHandle = this.activeHandle();
    const orientation = this.layout() === 'horizontal' ? 'vertical' : 'horizontal';

    return this.handles().map(index => {
      const first = panels[index]?.label() || `panel ${index + 1}`;
      const second = panels[index + 1]?.label() || `panel ${index + 2}`;
      const firstSize = Math.round(sizes[index] ?? 0);
      const secondSize = Math.round(sizes[index + 1] ?? 0);
      const position = this.handlePosition(index);
      const firstPanelId = panels[index]?.panelId;
      const secondPanelId = panels[index + 1]?.panelId;
      const valueRange = this.handleValueRange(index);

      return {
        active: activeHandle === index,
        controls: firstPanelId && secondPanelId ? `${firstPanelId} ${secondPanelId}` : null,
        index,
        label: `Resize ${first} and ${second}`,
        valueMax: Math.round(valueRange.max),
        valueMin: Math.round(valueRange.min),
        orientation,
        position: `${position}%`,
        valueNow: Math.round(position),
        valueText: `${first} ${firstSize}%, ${second} ${secondSize}%`
      };
    });
  });
  protected readonly splitterView = computed<SplitterView>(() => {
    const disabled = this.disabled();

    return {
      ariaLabel: this.ariaLabel(),
      className: [
        'ui-splitter',
        `ui-splitter--${this.layout()}`,
        this.activeHandle() != null ? 'ui-splitter--resizing' : '',
        disabled ? 'ui-splitter--disabled' : '',
        this.styleClass()
      ].filter(Boolean).join(' '),
      disabled,
      gutterSize: `${this.gutterSize()}px`,
      handles: this.handleViews(),
      style: this.style()
    };
  });

  constructor() {
    effect(() => this.initializePanels());
    this.destroyRef.onDestroy(() => this.removePointerListeners());
  }

  private handlePosition(index: number): number {
    return this.sizes().slice(0, index + 1).reduce((sum, size) => sum + size, 0);
  }

  private handleValueRange(index: number): { min: number; max: number } {
    const sizes = this.sizes();
    const minSizes = this.resolvedMinSizes(sizes.length);
    const beforePair = sizes.slice(0, index).reduce((sum, size) => sum + size, 0);
    const pairTotal = (sizes[index] ?? 0) + (sizes[index + 1] ?? 0);
    const minFirst = minSizes[index] ?? 0;
    const minSecond = minSizes[index + 1] ?? 0;

    return {
      min: beforePair + minFirst,
      max: beforePair + pairTotal - minSecond
    };
  }

  protected startResize(event: PointerEvent, index: number): void {
    if (this.disabled()) {
      return;
    }

    event.preventDefault();
    const startPosition = this.pointerPosition(event);
    this.resizeState = { index, startPosition, startSizes: [...this.sizes()] };
    this.activeHandle.set(index);
    this.resizeStart.emit(this.createEvent(index, event));
    this.removePointerListeners();

    const onPointerMove = (moveEvent: PointerEvent) => this.onPointerMove(moveEvent);
    const onPointerUp = (upEvent: PointerEvent) => this.endResize(upEvent);
    this.releasePointerListeners = this.pointerDragListeners.bind({
      move: onPointerMove,
      up: onPointerUp
    });
  }

  protected onGutterKeydown(event: KeyboardEvent, index: number): void {
    if (this.disabled()) {
      return;
    }

    const step = Math.max(1, this.keyboardStep());
    const largeStep = Math.max(step, this.keyboardLargeStep());
    const keyMap: Record<string, number> = this.layout() === 'horizontal'
      ? { ArrowLeft: -step, ArrowRight: step, PageUp: -largeStep, PageDown: largeStep, Home: -100, End: 100 }
      : { ArrowUp: -step, ArrowDown: step, PageUp: -largeStep, PageDown: largeStep, Home: -100, End: 100 };
    const delta = keyMap[event.key];

    if (delta == null) {
      return;
    }

    event.preventDefault();
    this.applyResize(index, delta, this.sizes(), event);
    this.persistState();
    this.resizeEnd.emit(this.createEvent(index, event));
  }

  private initializePanels(): void {
    const panels = this.panelList();
    this.panelCount.set(panels.length);
    const nextSizes = this.normalizeSizes(this.resolveConfiguredSizes(panels), panels.length);
    this.applySizes(nextSizes);
  }

  private resolveConfiguredSizes(panels: readonly UiSplitterPanelDirective[]): number[] {
    const storedSizes = this.loadState(panels.length);
    if (storedSizes.length === panels.length) {
      return storedSizes;
    }

    if (this.panelSizes().length === panels.length) {
      return this.panelSizes();
    }

    const panelInputSizes = panels.map(panel => panel.size()).filter((size): size is number => typeof size === 'number');
    if (panelInputSizes.length === panels.length) {
      return panelInputSizes;
    }

    return Array.from({ length: panels.length }, () => 100 / Math.max(1, panels.length));
  }

  private onPointerMove(event: PointerEvent): void {
    if (!this.resizeState) {
      return;
    }

    const containerBounds = this.splitter()?.nativeElement.getBoundingClientRect();
    if (!containerBounds) {
      return;
    }
    const size = this.layout() === 'horizontal' ? containerBounds.width : containerBounds.height;
    const delta = size > 0 ? ((this.pointerPosition(event) - this.resizeState.startPosition) / size) * 100 : 0;
    this.applyResize(this.resizeState.index, delta, this.resizeState.startSizes, event);
  }

  private endResize(event: PointerEvent): void {
    const index = this.resizeState?.index ?? 0;
    this.resizeState = null;
    this.activeHandle.set(null);
    this.persistState();
    this.removePointerListeners();
    this.resizeEnd.emit(this.createEvent(index, event));
  }

  private applyResize(index: number, delta: number, baseSizes: number[], originalEvent: PointerEvent | KeyboardEvent): void {
    const nextSizes = [...baseSizes];
    const minSizes = this.resolvedMinSizes(nextSizes.length);
    const pairTotal = nextSizes[index] + nextSizes[index + 1];
    const minFirst = minSizes[index] ?? 0;
    const minSecond = minSizes[index + 1] ?? 0;
    const nextFirst = Math.min(Math.max(baseSizes[index] + delta, minFirst), pairTotal - minSecond);
    nextSizes[index] = nextFirst;
    nextSizes[index + 1] = pairTotal - nextFirst;
    this.applySizes(nextSizes);
    this.resize.emit(this.createEvent(index, originalEvent));
  }

  private applySizes(sizes: number[]): void {
    this.sizes.set(sizes);
    this.panelList().forEach((panel, index) => panel.setResolvedSize(sizes[index] ?? 0));
  }

  private normalizeSizes(sizes: number[], count: number): number[] {
    if (!count) {
      return [];
    }

    const initial = sizes.length === count ? sizes : Array.from({ length: count }, () => 100 / count);
    const total = initial.reduce((sum, size) => sum + Math.max(0, size), 0);
    const normalized = total > 0 ? initial.map(size => (Math.max(0, size) / total) * 100) : Array.from({ length: count }, () => 100 / count);
    const minSizes = this.resolvedMinSizes(count);
    const result = normalized.map((size, index) => Math.max(size, minSizes[index] ?? 0));
    const resultTotal = result.reduce((sum, size) => sum + size, 0);

    return result.map(size => (size / resultTotal) * 100);
  }

  private resolvedMinSizes(count: number): number[] {
    return Array.from({ length: count }, (_, index) => {
      const configured = this.minSizes()[index];
      const panelMin = this.panelList()[index]?.minSize();
      return Math.max(0, Math.min(80, typeof configured === 'number' ? configured : panelMin ?? 10));
    });
  }

  private pointerPosition(event: PointerEvent): number {
    return this.layout() === 'horizontal' ? event.clientX : event.clientY;
  }

  private createEvent(index: number, originalEvent: PointerEvent | KeyboardEvent): SplitterResizeEvent {
    return {
      index,
      layout: this.layout(),
      sizes: [...this.sizes()],
      originalEvent
    };
  }

  private panelList(): readonly UiSplitterPanelDirective[] {
    return this.panels();
  }

  private storage(): Storage | null {
    return this.browserStorage.get(this.stateStorage());
  }

  private loadState(count: number): number[] {
    const key = this.stateKey();
    if (!key) {
      return [];
    }

    try {
      const parsed = JSON.parse(this.storage()?.getItem(key) ?? '[]') as unknown;
      return Array.isArray(parsed) && parsed.length === count && parsed.every(value => typeof value === 'number') ? parsed : [];
    } catch {
      return [];
    }
  }

  private persistState(): void {
    const key = this.stateKey();
    if (!key) {
      return;
    }

    try {
      this.storage()?.setItem(key, JSON.stringify(this.sizes()));
    } catch {
      // Storage can be unavailable in hardened browser contexts.
    }
  }

  private removePointerListeners(): void {
    this.releasePointerListeners?.();
    this.releasePointerListeners = undefined;
  }
}
