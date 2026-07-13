import { UiIconComponent } from '../../data-display/ui-icon/ui-icon.component';
import { NgStyle } from '@angular/common';
import { A11yModule } from '@angular/cdk/a11y';
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  HostListener,
  computed,
  effect,
  inject,
  input,
  model,
  output,
  signal,
  viewChild
} from '@angular/core';
import { ViewportRuler } from '@angular/cdk/scrolling';
import { MatButtonModule } from '@angular/material/button';
import { createUiId } from '@vertexng/design-system-types';
import { UiDomMetrics } from '../../shared/dom-metrics';
import { UiOverlayEnvironment } from '../../shared/overlay-environment';
import { UiPointerDragListeners } from '../../shared/pointer-drag-listeners';

export type DrawerPosition = 'left' | 'right' | 'top' | 'bottom';
export type DrawerCloseReason = 'close-button' | 'backdrop' | 'escape' | 'programmatic';
export type DrawerContentStyle = Record<string, string | number | null | undefined>;

export interface DrawerResizeEvent {
  position: DrawerPosition;
  size: string;
  pixelSize: number;
  originalEvent: PointerEvent | KeyboardEvent;
}

interface DrawerResizeState {
  startPointerPosition: number;
  startSize: number;
}

interface DrawerView {
  ariaDescribedBy: string;
  ariaLabel: string | null;
  ariaLabelledBy: string | null;
  classes: string;
  closable: boolean;
  contentId: string;
  contentStyle: DrawerContentStyle;
  modal: boolean;
  open: boolean;
  panelId: string;
  resizable: boolean;
  resizeHandleClasses: string;
  resizeHandleId: string;
  resizeHandleOrientation: 'horizontal' | 'vertical';
  resizeValueMax: number;
  resizeValueMin: number;
  resizeValueNow: number;
  resizeValueText: string;
  showBackdrop: boolean;
  showFooter: boolean;
  style: Record<string, string>;
  subheader: string;
  title: string;
  titleId: string;
}

@Component({
  selector: 'ui-drawer',
  standalone: true,
  imports: [UiIconComponent, A11yModule, NgStyle, MatButtonModule],
  templateUrl: './ui-drawer.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-drawer.component.scss'
})
export class UiDrawerComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly viewportRuler = inject(ViewportRuler);
  private readonly domMetrics = inject(UiDomMetrics);
  private readonly overlayEnvironment = inject(UiOverlayEnvironment);
  private readonly pointerDragListeners = inject(UiPointerDragListeners);
  private readonly drawerPanel = viewChild<ElementRef<HTMLElement>>('drawerPanel');
  private readonly resizedSize = signal<string>('');
  private readonly isResizing = signal<boolean>(false);

  private previouslyFocusedElement: HTMLElement | null = null;
  private pendingCloseReason: DrawerCloseReason = 'programmatic';
  private resizeState: DrawerResizeState | null = null;
  private releasePointerListeners?: () => void;

  header = input<string>('');
  subheader = input<string>('');
  ariaLabel = input<string>('');
  ariaDescribedBy = input<string>('');
  position = input<DrawerPosition>('right');
  size = input<string>('28rem');
  resizable = input<boolean>(false);
  minSize = input<number>(280);
  maxSize = input<number | null>(null);
  resizeStep = input<number>(24);
  modal = input<boolean>(true);
  dismissible = input<boolean>(true);
  closable = input<boolean>(true);
  closeOnEscape = input<boolean>(true);
  showFooter = input<boolean>(false);
  contentStyle = input<DrawerContentStyle>({});
  styleClass = input<string>('');

  open = model<boolean>(false);

  private previousOpen = this.open();

  onHide = output<DrawerCloseReason>();
  resizeStart = output<DrawerResizeEvent>();
  resize = output<DrawerResizeEvent>();
  resizeEnd = output<DrawerResizeEvent>();

  private readonly idPrefix = createUiId('ui-drawer');

  readonly drawerPanelId = `${this.idPrefix}-panel`;
  readonly drawerTitleId = `${this.idPrefix}-title`;
  readonly drawerContentId = `${this.idPrefix}-content`;
  readonly resizeHandleId = `${this.idPrefix}-resize`;

  readonly drawerClasses = computed(() => [
    'ui-drawer',
    `ui-drawer--${this.position()}`,
    this.modal() ? 'ui-drawer--modal' : 'ui-drawer--inline',
    this.resizable() ? 'ui-drawer--resizable' : '',
    this.isResizing() ? 'ui-drawer--resizing' : '',
    this.styleClass()
  ].filter(Boolean).join(' '));

  readonly drawerStyle = computed(() => {
    const size = this.resizedSize() || this.size();

    return this.isHorizontal()
      ? { height: size, minHeight: `${this.minSize()}px`, maxHeight: `${this.resolvedMaxSize()}px` }
      : { width: size, minWidth: `${this.minSize()}px`, maxWidth: `${this.resolvedMaxSize()}px` };
  });

  readonly drawerAriaLabel = computed(() => this.ariaLabel() || this.header() || 'Drawer');
  readonly drawerDescribedBy = computed(() => this.ariaDescribedBy() || this.drawerContentId);
  readonly resizeHandleClasses = computed(() => [
    'ui-drawer-resize-handle',
    `ui-drawer-resize-handle--${this.position()}`
  ].join(' '));
  readonly resizeHandleOrientation = computed(() => this.isHorizontal() ? 'horizontal' : 'vertical');
  readonly resizeHandleValueMax = computed(() => Math.round(this.resolvedMaxSize()));
  readonly resizeHandleValueNow = computed(() => Math.round(this.clampSize(this.getCurrentPixelSize())));
  readonly resizeHandleValueText = computed(() => `${this.resizeHandleValueNow()} pixels`);
  readonly drawerView = computed<DrawerView>(() => {
    const title = this.header();
    const modal = this.modal();

    return {
      ariaDescribedBy: this.drawerDescribedBy(),
      ariaLabel: title ? null : this.drawerAriaLabel(),
      ariaLabelledBy: title ? this.drawerTitleId : null,
      classes: this.drawerClasses(),
      closable: this.closable(),
      contentId: this.drawerContentId,
      contentStyle: this.contentStyle(),
      modal,
      open: this.open(),
      panelId: this.drawerPanelId,
      resizable: this.resizable(),
      resizeHandleClasses: this.resizeHandleClasses(),
      resizeHandleId: this.resizeHandleId,
      resizeHandleOrientation: this.resizeHandleOrientation(),
      resizeValueMax: this.resizeHandleValueMax(),
      resizeValueMin: this.minSize(),
      resizeValueNow: this.resizeHandleValueNow(),
      resizeValueText: this.resizeHandleValueText(),
      showBackdrop: modal,
      showFooter: this.showFooter(),
      style: this.drawerStyle(),
      subheader: this.subheader(),
      title,
      titleId: this.drawerTitleId
    };
  });

  private readonly focusOnOpenChange = effect(() => {
    const open = this.open();

    if (open === this.previousOpen) {
      return;
    }

    this.previousOpen = open;

    if (!open) {
      const closeReason = this.pendingCloseReason;
      this.pendingCloseReason = 'programmatic';
      this.endActiveResize();
      this.restoreFocus();
      this.onHide.emit(closeReason);
      return;
    }

    this.pendingCloseReason = 'programmatic';
    this.captureActiveElement();
  });

  private readonly focusRenderedDrawer = effect(() => {
    const drawerPanel = this.drawerPanel();

    if (this.open() && drawerPanel) {
      drawerPanel.nativeElement.focus({ preventScroll: true });
    }
  });

  constructor() {
    this.destroyRef.onDestroy(() => this.endActiveResize());
  }

  closeDrawer(reason: DrawerCloseReason = 'programmatic'): void {
    if (!this.open()) {
      return;
    }

    this.pendingCloseReason = reason;
    this.open.set(false);
  }

  onBackdropClick(): void {
    if (this.dismissible()) {
      this.closeDrawer('backdrop');
    }
  }

  startResize(event: PointerEvent): void {
    if (!this.resizable() || event.button !== 0) {
      return;
    }

    const drawerPanel = this.drawerPanel()?.nativeElement;

    if (!drawerPanel) {
      return;
    }

    event.preventDefault();

    const rect = drawerPanel.getBoundingClientRect();
    this.resizeState = {
      startPointerPosition: this.getPointerPosition(event),
      startSize: this.isHorizontal() ? rect.height : rect.width
    };
    this.isResizing.set(true);

    this.addResizeListeners();
    this.resizeStart.emit(this.createResizeEvent(event, this.resizeState.startSize));
  }

  onResizeHandleKeydown(event: KeyboardEvent): void {
    if (!this.resizable()) {
      return;
    }

    const currentSize = this.getCurrentPixelSize();
    const maxSize = this.resolvedMaxSize();
    let nextSize: number | null = null;

    if (event.key === 'Home') {
      nextSize = this.minSize();
    } else if (event.key === 'End') {
      nextSize = maxSize;
    } else {
      const step = event.shiftKey ? this.resizeStep() * 2 : this.resizeStep();
      const direction = this.getKeyboardDirection(event.key);

      if (direction !== 0) {
        nextSize = currentSize + (direction * step);
      }
    }

    if (nextSize === null) {
      return;
    }

    event.preventDefault();
    const pixelSize = this.applyResizeSize(nextSize);
    this.resize.emit(this.createResizeEvent(event, pixelSize));
    this.resizeEnd.emit(this.createResizeEvent(event, pixelSize));
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.open() && this.closeOnEscape()) {
      this.closeDrawer('escape');
    }
  }

  private addResizeListeners(): void {
    this.endResizeListeners();

    const handlePointerMove = (event: PointerEvent) => this.onPointerMove(event);
    const handlePointerUp = (event: PointerEvent) => this.onPointerUp(event);

    this.releasePointerListeners = this.pointerDragListeners.bind({
      move: handlePointerMove,
      up: handlePointerUp
    });
  }

  private onPointerMove(event: PointerEvent): void {
    if (!this.resizeState) {
      return;
    }

    event.preventDefault();
    const delta = this.getResizeDelta(this.getPointerPosition(event));
    const pixelSize = this.applyResizeSize(this.resizeState.startSize + delta);
    this.resize.emit(this.createResizeEvent(event, pixelSize));
  }

  private onPointerUp(event: PointerEvent): void {
    if (!this.resizeState) {
      return;
    }

    event.preventDefault();
    const pixelSize = this.getCurrentPixelSize();
    this.endActiveResize();
    this.resizeEnd.emit(this.createResizeEvent(event, pixelSize));
  }

  private applyResizeSize(size: number): number {
    const pixelSize = this.clampSize(size);
    this.resizedSize.set(`${Math.round(pixelSize)}px`);

    return pixelSize;
  }

  private endActiveResize(): void {
    this.resizeState = null;
    this.isResizing.set(false);
    this.endResizeListeners();
  }

  private endResizeListeners(): void {
    this.releasePointerListeners?.();
    this.releasePointerListeners = undefined;
  }

  private captureActiveElement(): void {
    this.previouslyFocusedElement = this.overlayEnvironment.captureActiveElement();
  }

  private restoreFocus(): void {
    this.overlayEnvironment.restoreFocus(this.previouslyFocusedElement);
    this.previouslyFocusedElement = null;
  }

  private getPointerPosition(event: PointerEvent): number {
    return this.isHorizontal() ? event.clientY : event.clientX;
  }

  private getResizeDelta(currentPointerPosition: number): number {
    if (!this.resizeState) {
      return 0;
    }

    const delta = currentPointerPosition - this.resizeState.startPointerPosition;
    const position = this.position();

    return position === 'right' || position === 'bottom'
      ? delta * -1
      : delta;
  }

  private getKeyboardDirection(key: string): number {
    const position = this.position();

    if (this.isHorizontal()) {
      if (key === 'ArrowUp') {
        return position === 'bottom' ? 1 : -1;
      }

      if (key === 'ArrowDown') {
        return position === 'top' ? 1 : -1;
      }
    } else {
      if (key === 'ArrowLeft') {
        return position === 'right' ? 1 : -1;
      }

      if (key === 'ArrowRight') {
        return position === 'left' ? 1 : -1;
      }
    }

    return 0;
  }

  private getCurrentPixelSize(): number {
    const parsedResizedSize = this.parseSizeToPixels(this.resizedSize());

    if (parsedResizedSize !== null) {
      return parsedResizedSize;
    }

    const rect = this.drawerPanel()?.nativeElement.getBoundingClientRect();

    if (rect) {
      return this.isHorizontal() ? rect.height : rect.width;
    }

    const parsedSize = this.parseSizeToPixels(this.size());

    return parsedSize !== null
      ? parsedSize
      : this.minSize();
  }

  private parseSizeToPixels(size: string): number | null {
    const normalizedSize = size.trim().toLowerCase();

    if (!normalizedSize) {
      return null;
    }

    const match = normalizedSize.match(/^(-?\d+(?:\.\d+)?)(px|rem|em|vw|vh|vmin|vmax|%)?$/);

    if (!match) {
      return null;
    }

    const numericSize = Number.parseFloat(match[1]);

    if (!Number.isFinite(numericSize)) {
      return null;
    }

    const unit = match[2] ?? 'px';
    const viewport = this.viewportRuler.getViewportSize();

    switch (unit) {
      case 'px':
        return numericSize;
      case 'rem':
        return numericSize * this.domMetrics.rootFontSize();
      case 'em':
        return numericSize * this.domMetrics.elementFontSize(this.drawerPanel()?.nativeElement);
      case 'vw':
        return (numericSize / 100) * viewport.width;
      case 'vh':
        return (numericSize / 100) * viewport.height;
      case 'vmin':
        return (numericSize / 100) * Math.min(viewport.width, viewport.height);
      case 'vmax':
        return (numericSize / 100) * Math.max(viewport.width, viewport.height);
      case '%':
        return (numericSize / 100) * (this.isHorizontal() ? viewport.height : viewport.width);
      default:
        return null;
    }
  }
  private clampSize(size: number): number {
    return Math.min(Math.max(size, this.minSize()), this.resolvedMaxSize());
  }

  private resolvedMaxSize(): number {
    const configuredMaxSize = this.maxSize();

    if (configuredMaxSize !== null) {
      return Math.max(configuredMaxSize, this.minSize());
    }

    const viewport = this.viewportRuler.getViewportSize();
    const viewportSize = this.isHorizontal() ? viewport.height : viewport.width;

    return Math.max(viewportSize - 32, this.minSize());
  }

  private createResizeEvent(originalEvent: PointerEvent | KeyboardEvent, pixelSize: number): DrawerResizeEvent {
    const roundedSize = Math.round(pixelSize);

    return {
      position: this.position(),
      size: `${roundedSize}px`,
      pixelSize: roundedSize,
      originalEvent
    };
  }

  private isHorizontal(): boolean {
    const position = this.position();

    return position === 'top' || position === 'bottom';
  }
}
