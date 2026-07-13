import { UiIconComponent } from '../../data-display/ui-icon/ui-icon.component';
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
import { A11yModule } from '@angular/cdk/a11y';
import { ViewportRuler } from '@angular/cdk/scrolling';
import { NgStyle } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { createUiId } from '@vertexng/design-system-types';
import { UiDomMetrics } from '../../shared/dom-metrics';
import { UiOverlayEnvironment } from '../../shared/overlay-environment';
import { UiPointerDragListeners } from '../../shared/pointer-drag-listeners';

export type DialogPosition = 'center' | 'top' | 'bottom' | 'left' | 'right' | 'topleft' | 'topright' | 'bottomleft' | 'bottomright';
export type DialogSeverity = 'success' | 'info' | 'warn' | 'danger' | 'help' | 'primary' | 'secondary' | 'contrast' | null | undefined;
export type DialogBreakpoints = Record<string, string>;
export type DialogContentStyle = Record<string, string | number | null | undefined>;

interface DialogPoint {
  x: number;
  y: number;
}

interface DialogDragState {
  startPointer: DialogPoint;
  startOffset: DialogPoint;
}

interface DialogResizeState {
  startPointer: DialogPoint;
  startSize: {
    width: number;
    height: number;
  };
}

@Component({
  selector: 'ui-dialog',
  standalone: true,
  imports: [UiIconComponent, A11yModule, NgStyle, MatButtonModule, MatProgressSpinnerModule],
  templateUrl: './ui-dialog.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-dialog.component.scss'
})
export class UiDialogComponent {
  private readonly destroyRef = inject(DestroyRef);
  private readonly viewportRuler = inject(ViewportRuler);
  private readonly domMetrics = inject(UiDomMetrics);
  private readonly overlayEnvironment = inject(UiOverlayEnvironment);
  private readonly pointerDragListeners = inject(UiPointerDragListeners);
  private readonly dialogPanel = viewChild<ElementRef<HTMLElement>>('dialogPanel');
  private previouslyFocusedElement: HTMLElement | null = null;
  private dragState: DialogDragState | null = null;
  private resizeState: DialogResizeState | null = null;
  private releasePointerListeners?: () => void;

  header = input<string>('');
  ariaLabel = input<string>('');
  ariaDescribedBy = input<string>('');
  modal = input<boolean>(true);
  draggable = input<boolean>(false);
  resizable = input<boolean>(false);
  closable = input<boolean>(true);
  closeOnEscape = input<boolean>(true);
  dismissableMask = input<boolean>(false);
  maximizable = input<boolean>(false);
  width = input<string>('50vw');
  height = input<string>('auto');
  minWidth = input<number>(280);
  minHeight = input<number>(160);
  breakpoints = input<DialogBreakpoints>({ '960px': '75vw', '640px': '95vw' });
  position = input<DialogPosition>('center');
  contentStyle = input<DialogContentStyle>({});
  styleClass = input<string>('');

  showFooter = input<boolean>(true);
  showHeaderTemplate = input<boolean>(false);
  hasCustomFooter = input<boolean>(false);
  showCancelButton = input<boolean>(true);
  showConfirmButton = input<boolean>(true);
  cancelLabel = input<string>('Cancel');
  confirmLabel = input<string>('Confirm');
  cancelIcon = input<string>('times');
  confirmIcon = input<string>('check');
  confirmSeverity = input<DialogSeverity>('primary');
  confirmLoading = input<boolean>(false);

  visible = model<boolean>(false);
  private previousVisible = this.visible();
  maximized = model<boolean>(false);

  onShow = output<void>();
  onHide = output<void>();
  confirm = output<void>();
  cancel = output<void>();

  private readonly viewportWidth = signal(this.getViewportWidth());
  private readonly dragOffset = signal<DialogPoint>({ x: 0, y: 0 });
  private readonly resizedWidth = signal<string>('');
  private readonly resizedHeight = signal<string>('');
  private readonly isDragging = signal<boolean>(false);
  private readonly isResizing = signal<boolean>(false);

  private readonly idPrefix = createUiId('ui-dialog');

  readonly dialogPanelId = `${this.idPrefix}-panel`;
  readonly dialogTitleId = `${this.idPrefix}-title`;
  readonly dialogContentId = `${this.idPrefix}-content`;
  readonly dialogResizeHandleId = `${this.idPrefix}-resize`;

  readonly dialogClasses = computed(() => [
    'ui-dialog',
    `ui-dialog--${this.position()}`,
    this.maximized() ? 'ui-dialog--maximized' : '',
    this.draggable() ? 'ui-dialog--draggable' : '',
    this.resizable() ? 'ui-dialog--resizable' : '',
    this.isDragging() ? 'ui-dialog--dragging' : '',
    this.isResizing() ? 'ui-dialog--resizing' : '',
    this.confirmLoading() ? 'ui-dialog--busy' : '',
    this.styleClass()
  ].filter(Boolean).join(' '));

  dialogStyle = computed(() => {
    if (this.maximized()) {
      return {};
    }

    const dragOffset = this.dragOffset();

    return {
      width: this.resizedWidth() || this.responsiveWidth(),
      height: this.resizedHeight() || this.height(),
      '--ui-dialog-drag-x': `${dragOffset.x}px`,
      '--ui-dialog-drag-y': `${dragOffset.y}px`
    };
  });

  readonly confirmButtonClasses = computed(() => [
    'ui-dialog-action',
    `ui-dialog-action--${this.confirmSeverity() || 'primary'}`
  ].join(' '));

  readonly dialogAriaLabel = computed(() => this.ariaLabel() || this.header() || 'Dialog');
  readonly dialogDescribedBy = computed(() => this.ariaDescribedBy() || this.dialogContentId);
  readonly maximizeAriaLabel = computed(() => this.maximized() ? 'Restore dialog' : 'Maximize dialog');
  readonly resizeValueText = computed(() => {
    const resizedWidth = this.resizedWidth();
    const resizedHeight = this.resizedHeight();
    const size = this.getCurrentDialogSize();
    const width = this.parseSizeToPixels(resizedWidth, this.getViewportWidth()) ?? size.width;
    const height = this.parseSizeToPixels(resizedHeight, this.getViewportHeight()) ?? size.height;

    return `${Math.round(width)} by ${Math.round(height)} pixels`;
  });
  readonly resizeValueNow = computed(() => Math.round(
    this.parseSizeToPixels(this.resizedWidth(), this.getViewportWidth()) ?? this.getCurrentDialogSize().width
  ));
  readonly resizeValueMin = computed(() => this.minWidth());
  readonly resizeValueMax = computed(() => this.getMaxDialogWidth());

  private readonly focusOnVisibleChange = effect(() => {
    const visible = this.visible();

    if (visible === this.previousVisible) {
      return;
    }

    this.previousVisible = visible;

    if (visible) {
      this.captureActiveElement();
      this.onShow.emit();
      return;
    }

    this.endActiveDrag();
    this.endActiveResize();
    this.restoreFocus();
    this.onHide.emit();
  });

  private readonly focusRenderedDialog = effect(() => {
    const dialogPanel = this.dialogPanel();

    if (this.visible() && dialogPanel) {
      dialogPanel.nativeElement.focus({ preventScroll: true });
    }
  });

  constructor() {
    this.destroyRef.onDestroy(() => {
      this.endActiveDrag();
      this.endActiveResize();
    });
  }

  onHideDialog(): void {
    this.visible.set(false);
  }

  onConfirmClick(): void {
    this.confirm.emit();
  }

  onCancel(): void {
    this.visible.set(false);
    this.cancel.emit();
  }

  toggleMaximized(): void {
    this.maximized.set(!this.maximized());
    this.endActiveDrag();
    this.endActiveResize();
  }

  startDrag(event: PointerEvent): void {
    if (!this.draggable() || this.maximized() || event.button !== 0 || this.isInteractiveEvent(event)) {
      return;
    }

    event.preventDefault();
    this.dragState = {
      startPointer: { x: event.clientX, y: event.clientY },
      startOffset: this.dragOffset()
    };
    this.isDragging.set(true);
    this.addPointerListeners(
      event => this.onDragMove(event),
      event => this.onDragEnd(event)
    );
  }

  startResize(event: PointerEvent): void {
    if (!this.resizable() || this.maximized() || event.button !== 0) {
      return;
    }

    this.focusEventTarget(event.currentTarget);
    event.preventDefault();
    this.resizeState = {
      startPointer: { x: event.clientX, y: event.clientY },
      startSize: this.getCurrentDialogSize()
    };
    this.isResizing.set(true);
    this.addPointerListeners(
      event => this.onResizeMove(event),
      event => this.onResizeEnd(event)
    );
  }

  onResizeHandleKeydown(event: KeyboardEvent): void {
    if (!this.resizable() || this.maximized()) {
      return;
    }

    const currentSize = this.getCurrentDialogSize();
    const step = event.shiftKey ? 48 : 24;
    let nextWidth = currentSize.width;
    let nextHeight = currentSize.height;

    if (event.key === 'ArrowRight') {
      nextWidth += step;
    } else if (event.key === 'ArrowLeft') {
      nextWidth -= step;
    } else if (event.key === 'ArrowDown') {
      nextHeight += step;
    } else if (event.key === 'ArrowUp') {
      nextHeight -= step;
    } else if (event.key === 'Home') {
      nextWidth = this.minWidth();
      nextHeight = this.minHeight();
    } else if (event.key === 'End') {
      nextWidth = this.getMaxDialogWidth();
      nextHeight = this.getMaxDialogHeight();
    } else {
      return;
    }

    event.preventDefault();
    this.applyDialogSize(nextWidth, nextHeight);
  }

  @HostListener('window:resize')
  onResize(): void {
    this.viewportWidth.set(this.getViewportWidth());
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.visible() && this.closeOnEscape()) {
      this.onHideDialog();
    }
  }

  private addPointerListeners(
    pointerMoveHandler: (event: PointerEvent) => void,
    pointerUpHandler: (event: PointerEvent) => void
  ): void {
    this.endPointerListeners();
    this.releasePointerListeners = this.pointerDragListeners.bind({
      move: pointerMoveHandler,
      up: pointerUpHandler
    });
  }

  private onDragMove(event: PointerEvent): void {
    if (!this.dragState) {
      return;
    }

    event.preventDefault();
    this.dragOffset.set({
      x: this.dragState.startOffset.x + event.clientX - this.dragState.startPointer.x,
      y: this.dragState.startOffset.y + event.clientY - this.dragState.startPointer.y
    });
  }

  private onDragEnd(event: PointerEvent): void {
    event.preventDefault();
    this.endActiveDrag();
  }

  private onResizeMove(event: PointerEvent): void {
    if (!this.resizeState) {
      return;
    }

    event.preventDefault();
    this.applyDialogSize(
      this.resizeState.startSize.width + event.clientX - this.resizeState.startPointer.x,
      this.resizeState.startSize.height + event.clientY - this.resizeState.startPointer.y
    );
  }

  private onResizeEnd(event: PointerEvent): void {
    event.preventDefault();
    this.endActiveResize();
  }

  private endActiveDrag(): void {
    this.dragState = null;
    this.isDragging.set(false);
    this.endPointerListeners();
  }

  private endActiveResize(): void {
    this.resizeState = null;
    this.isResizing.set(false);
    this.endPointerListeners();
  }

  private endPointerListeners(): void {
    this.releasePointerListeners?.();
    this.releasePointerListeners = undefined;
  }

  private responsiveWidth(): string {
    const width = this.width();
    const entries = Object.entries(this.breakpoints())
      .map(([breakpoint, value]) => ({ breakpoint: Number.parseInt(breakpoint, 10), value }))
      .filter(item => Number.isFinite(item.breakpoint))
      .sort((a, b) => a.breakpoint - b.breakpoint);

    return entries.find(item => this.viewportWidth() <= item.breakpoint)?.value ?? width;
  }

  private getViewportWidth(): number {
    return this.viewportRuler.getViewportSize().width;
  }

  private captureActiveElement(): void {
    this.previouslyFocusedElement = this.overlayEnvironment.captureActiveElement();
  }

  private restoreFocus(): void {
    this.overlayEnvironment.restoreFocus(this.previouslyFocusedElement);
    this.previouslyFocusedElement = null;
  }

  private isInteractiveEvent(event: PointerEvent): boolean {
    return event.composedPath().some(target => target instanceof HTMLElement && this.isInteractiveElement(target));
  }

  private isInteractiveElement(element: HTMLElement): boolean {
    return ['BUTTON', 'A', 'INPUT', 'TEXTAREA', 'SELECT'].includes(element.tagName) || element.getAttribute('role') === 'button';
  }

  private focusEventTarget(target: EventTarget | null): void {
    if (target instanceof HTMLElement) {
      target.focus({ preventScroll: true });
    }
  }

  private getCurrentDialogSize(): { width: number; height: number } {
    const rect = this.dialogPanel()?.nativeElement.getBoundingClientRect();

    if (rect) {
      return { width: rect.width, height: rect.height };
    }

    return {
      width: this.parseSizeToPixels(this.resizedWidth() || this.responsiveWidth(), this.getViewportWidth()) ?? this.minWidth(),
      height: this.parseSizeToPixels(this.resizedHeight() || this.height(), this.getViewportHeight()) ?? this.minHeight()
    };
  }

  private applyDialogSize(width: number, height: number): void {
    const nextWidth = Math.round(Math.min(Math.max(width, this.minWidth()), this.getMaxDialogWidth()));
    const nextHeight = Math.round(Math.min(Math.max(height, this.minHeight()), this.getMaxDialogHeight()));

    this.resizedWidth.set(`${nextWidth}px`);
    this.resizedHeight.set(`${nextHeight}px`);
  }

  private getMaxDialogWidth(): number {
    return Math.max(this.getViewportWidth() - 32, this.minWidth());
  }

  private getMaxDialogHeight(): number {
    return Math.max(this.getViewportHeight() - 32, this.minHeight());
  }

  private getViewportHeight(): number {
    return this.viewportRuler.getViewportSize().height;
  }

  private parseSizeToPixels(size: string, percentageBase: number): number | null {
    const normalizedSize = size.trim().toLowerCase();

    if (!normalizedSize || normalizedSize === 'auto') {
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
    const viewportWidth = this.getViewportWidth();
    const viewportHeight = this.getViewportHeight();

    switch (unit) {
      case 'px':
        return numericSize;
      case 'rem':
      case 'em':
        return numericSize * this.domMetrics.rootFontSize();
      case 'vw':
        return (numericSize / 100) * viewportWidth;
      case 'vh':
        return (numericSize / 100) * viewportHeight;
      case 'vmin':
        return (numericSize / 100) * Math.min(viewportWidth, viewportHeight);
      case 'vmax':
        return (numericSize / 100) * Math.max(viewportWidth, viewportHeight);
      case '%':
        return (numericSize / 100) * percentageBase;
      default:
        return null;
    }
  }
}
