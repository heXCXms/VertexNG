import { A11yModule } from '@angular/cdk/a11y';
import {
	ChangeDetectionStrategy,
	Component,
	HostListener,
	OnDestroy,
	OnInit,
	TemplateRef,
	effect,
	inject,
	input,
	output,
	signal,
	ViewContainerRef,
	ChangeDetectorRef,
	computed,
	ElementRef,
	viewChild,
} from '@angular/core';
import {
	ConnectedPosition,
	FlexibleConnectedPositionStrategy,
	GlobalPositionStrategy,
	Overlay,
	OverlayModule,
	OverlayRef,
} from '@angular/cdk/overlay';
import { PortalModule, TemplatePortal } from '@angular/cdk/portal';
import { ViewportRuler } from '@angular/cdk/scrolling';
import { MatProgressSpinner } from '@angular/material/progress-spinner';
import { Subscription } from 'rxjs';

import { popoverAnimations } from './ui-popover.animations';
import { ArrowConfig, SpaceAvailable } from './ui-popover.interface';
import { PopoverRegistry } from './ui-popover.registry';
import { ArrowSide, MobileDisplayMode, PopoverPosition } from './ui-popover.types';
import { createUiId } from '@vertexng/design-system-types';
import { UiOverlayEnvironment } from '../../shared/overlay-environment';

const MIN_SPACE = 100;
const DEFAULT_OFFSET = 12;
const DEFAULT_ARROW_SIZE = 8;
const DEFAULT_VIEWPORT_MARGIN = 8;

@Component({
	selector: 'app-ui-popover, ui-popover',
	standalone: true,
	imports: [A11yModule, OverlayModule, PortalModule, MatProgressSpinner],
	templateUrl: './ui-popover.component.html',
	styleUrls: ['./ui-popover.component.scss'],
	changeDetection: ChangeDetectionStrategy.OnPush,
	animations: popoverAnimations,
})
export class UiPopoverComponent implements OnInit, OnDestroy {
	private readonly overlay = inject(Overlay);
	private readonly viewContainerRef = inject(ViewContainerRef);
	private readonly cdr = inject(ChangeDetectorRef);
	private readonly viewportRuler = inject(ViewportRuler);
	private readonly overlayEnvironment = inject(UiOverlayEnvironment);
	private readonly registry = PopoverRegistry.getInstance();

	private readonly popoverTemplate = viewChild.required<TemplateRef<unknown>>('popoverTemplate');
	private readonly popoverPanel = viewChild<ElementRef<HTMLElement>>('popoverPanel');
	private readonly popoverContent = viewChild<ElementRef<HTMLElement>>('popoverContent');
	private readonly popoverArrow = viewChild<ElementRef<HTMLElement>>('popoverArrow');

	// ==================== INPUTS ====================
	readonly position = input<PopoverPosition>('auto');
	readonly offset = input(DEFAULT_OFFSET);
	readonly showArrow = input(true);
	readonly arrowSize = input(DEFAULT_ARROW_SIZE);
	readonly viewportMargin = input(DEFAULT_VIEWPORT_MARGIN);

	readonly showBackdrop = input(false);
	readonly closeOnBackdropClick = input(true);
	readonly closeOnEscape = input(true);
	readonly closeOnOutsideClick = input(true);

	readonly panelClass = input('');
	readonly ariaLabel = input('Popover');
	readonly ariaDescribedBy = input('');
	readonly role = input<'dialog' | 'menu' | 'tooltip'>('dialog');
	readonly focusOnOpen = input(true);
	readonly minWidth = input<string | number>(100);
	readonly maxWidth = input<string | number>('90vw');
	readonly maxHeight = input<string | number>('80vh');
	readonly loaderClass = input('');

	readonly closeOthersOnOpen = input(true);
	readonly group = input('default');
	readonly loading = input(false);

	// Mobile
	readonly mobileEnabled = input(true);
	readonly mobileBreakpoint = input(768);
	readonly mobileDisplayMode = input<MobileDisplayMode>('center');
	readonly mobileFullWidth = input(false);
	readonly mobileWidth = input('90vw');
	readonly mobileMaxWidth = input('400px');

	// ==================== OUTPUTS ====================
	readonly opened = output<void>();
	readonly closed = output<void>();

	// ==================== STATE ====================
	readonly isOpen = signal(false);
	readonly currentPosition = signal<PopoverPosition>('bottom');
	readonly isMobile = signal(false);
	readonly arrowSide = signal<ArrowSide>('top');
	readonly arrowOffset = signal(50);
	readonly computedMaxHeight = signal('80vh');
	readonly contentState = signal<'loading' | 'loaded'>('loading');
	private readonly idPrefix = createUiId('ui-popover');
	readonly popoverId = `${this.idPrefix}-panel`;
	readonly contentId = `${this.idPrefix}-content`;
	readonly loaderClasses = computed(() => this.loaderClass());
	readonly popoverDescribedBy = computed(() => this.ariaDescribedBy() || this.contentId);
	readonly popoverAriaModal = computed(() => this.role() === 'dialog' && (this.showBackdrop() || this.isMobile()) ? 'true' : null);
	readonly shouldTrapFocus = computed(() => this.role() === 'dialog' && (this.showBackdrop() || this.isMobile()));

	private overlayRef: OverlayRef | null = null;
	private portal: TemplatePortal<unknown> | null = null;
	private targetElement: HTMLElement | null = null;
	private previouslyFocusedElement: HTMLElement | null = null;
	private releaseBodyResizeObserver: (() => void) | null = null;
	private overlaySubscriptions = new Subscription();
	private releaseMobileScrollLock: (() => void) | null = null;
	private prevLoading = true;

	constructor() {
		effect(() => {
			const isLoading = this.loading();
			this.contentState.set(isLoading ? 'loading' : 'loaded');

			if (this.prevLoading && !isLoading && this.isOpen()) {
				this.onContentLoaded();
				this.recalculateLayout();
			}
			this.prevLoading = isLoading;
		});
	}

	ngOnInit(): void {
		this.registry.register(this);
		this.checkMobile();
		this.initResizeObserver();
	}

	ngOnDestroy(): void {
		this.registry.unregister(this);
		this.releaseBodyResizeObserver?.();
		this.destroyOverlay();
		this.unlockMobileBodyScroll();
	}

	// ==================== PUBLIC API ====================

	show(event: Event, target: HTMLElement): void {
		if (this.isOpen()) {
			return;
		}

		this.targetElement = target;
		this.previouslyFocusedElement = target;

		if (this.closeOthersOnOpen()) {
			this.registry.closeAllExcept(this);
		}

		this.prevLoading = this.loading();
		this.checkMobile();
		this.createOverlay();
		this.isOpen.set(true);
		this.opened.emit();

		if (this.isMobile()) {
			this.lockMobileBodyScroll();
		}

		requestAnimationFrame(() => this.updateArrow());

		if (!this.loading()) {
			this.recalculateLayout();
		}
	}

	hide(): void {
		if (!this.isOpen()) return;

		this.destroyOverlay();
		this.isOpen.set(false);
		this.closed.emit();
		this.unlockMobileBodyScroll();
		this.restoreFocus();
	}

	toggle(event: Event, target: HTMLElement): void {
		this.isOpen() ? this.hide() : this.show(event, target);
	}

	static closeAll(): void {
		PopoverRegistry.getInstance().closeAll();
	}

	static getOpenCount(): number {
		return PopoverRegistry.getInstance().getOpenCount();
	}

	// ==================== PRIVATE METHODS ====================

	private onContentLoaded(): void {
		requestAnimationFrame(() => {
			this.recalculateLayout();
			this.updateArrow();
		});
	}

	private recalculateLayout(): void {
		if (!this.overlayRef || !this.targetElement || this.isMobile()) return;

		const popoverEl = this.getPopoverElement();
		if (!popoverEl) return;

		const space = this.getAvailableSpace();
		const bestPosition = this.determineBestPosition(space, popoverEl);
		const maxHeight = this.calculateMaxHeight(bestPosition, space);

		this.currentPosition.set(bestPosition);
		this.computedMaxHeight.set(`${maxHeight}px`);
		this.applyContentMaxHeight(popoverEl, maxHeight);
		this.overlayRef.updatePosition();
		requestAnimationFrame(() => {
			this.updateArrow();
		});
		this.cdr.detectChanges();
	}

	private getPopoverElement(): HTMLElement | null {
		return this.popoverPanel()?.nativeElement ?? null;
	}

	private applyContentMaxHeight(_popoverEl: HTMLElement, maxHeight: number): void {
		const contentEl = this.popoverContent()?.nativeElement;
		if (contentEl) {
			contentEl.style.maxHeight = `${maxHeight - 20}px`;
		}
	}

	private getAvailableSpace(): SpaceAvailable {
		if (!this.targetElement) {
			return { top: 0, bottom: 0, left: 0, right: 0 };
		}

		const rect = this.targetElement.getBoundingClientRect();
		const viewport = this.viewportRuler.getViewportSize();
		const margin = this.viewportMargin();
		const off = this.offset();

		return {
			top: rect.top - margin - off,
			bottom: viewport.height - rect.bottom - margin - off,
			left: rect.left - margin - off,
			right: viewport.width - rect.right - margin - off,
		};
	}

	private determineBestPosition(space: SpaceAvailable, popoverEl: HTMLElement): PopoverPosition {
		const preferred = this.position();

		if (preferred !== 'auto') {
			const rect = popoverEl.getBoundingClientRect();
			if (this.hasSpace(preferred, space, rect)) return preferred;

			const opposite = this.getOpposite(preferred);
			if (this.hasSpace(opposite, space, rect)) return opposite;

			for (const pos of this.getPerpendicular(preferred)) {
				if (this.hasSpace(pos, space, rect)) return pos;
			}
		}

		return this.findBestAutoPosition(space, popoverEl);
	}

	private findBestAutoPosition(space: SpaceAvailable, _popoverEl: HTMLElement): PopoverPosition {
		// Priority: bottom > right > left > top
		if (space.bottom >= MIN_SPACE) return 'bottom';
		if (space.right >= MIN_SPACE) return 'right';
		if (space.left >= MIN_SPACE) return 'left';
		if (space.top >= MIN_SPACE) return 'top';

		// Fallback to most space
		return (['bottom', 'top', 'right', 'left'] as PopoverPosition[])
			.map(pos => ({ pos, space: space[pos as keyof SpaceAvailable] }))
			.sort((a, b) => b.space - a.space)[0].pos;
	}

	private hasSpace(pos: PopoverPosition, space: SpaceAvailable, rect: DOMRect): boolean {
		const needed = pos === 'top' || pos === 'bottom' ? rect.height : rect.width;
		return space[pos as keyof SpaceAvailable] >= Math.min(needed, MIN_SPACE);
	}

	private getOpposite(pos: PopoverPosition): PopoverPosition {
		const map: Record<PopoverPosition, PopoverPosition> = {
			top: 'bottom',
			bottom: 'top',
			left: 'right',
			right: 'left',
			auto: 'bottom',
		};
		return map[pos];
	}

	private getPerpendicular(pos: PopoverPosition): PopoverPosition[] {
		return pos === 'top' || pos === 'bottom' ? ['right', 'left'] : ['bottom', 'top'];
	}

	private calculateMaxHeight(pos: PopoverPosition, space: SpaceAvailable): number {
		const maxVh = this.viewportRuler.getViewportSize().height * 0.8;

		switch (pos) {
			case 'bottom':
				// Fill bottom completely, then can use top for remaining
				// Bottom gets priority, top is bonus
				return Math.min(space.bottom + space.top * 0.5, maxVh);

			case 'top':
				// Fill top completely, then can use bottom for remaining
				return Math.min(space.top + space.bottom * 0.5, maxVh);

			case 'left':
			case 'right':
				return Math.min(space.top + space.bottom, maxVh);

			default:
				return maxVh;
		}
	}

	// ==================== ARROW ====================

	private updateArrow(): void {
		if (!this.overlayRef || !this.targetElement || !this.showArrow() || this.isMobile()) return;

		const popoverEl = this.getPopoverElement();
		const arrowEl = this.popoverArrow()?.nativeElement;
		if (!popoverEl || !arrowEl) return;

		const targetRect = this.targetElement.getBoundingClientRect();
		const popoverRect = popoverEl.getBoundingClientRect();
		const config = this.calculateArrowConfig(targetRect, popoverRect);

		this.arrowSide.set(config.side);
		this.arrowOffset.set(config.offset);
		this.applyArrowStyles(arrowEl, config);
		this.cdr.detectChanges();
	}

	private calculateArrowConfig(targetRect: DOMRect, popoverRect: DOMRect): ArrowConfig {
		const pos = this.currentPosition();
		const minOffset = this.arrowSize() + 12;

		const sideMap: Record<PopoverPosition, ArrowSide> = {
			bottom: 'top',
			top: 'bottom',
			right: 'left',
			left: 'right',
			auto: 'top',
		};

		const side = sideMap[pos];
		const isHorizontal = side === 'top' || side === 'bottom';

		const targetCenter = isHorizontal ? targetRect.left + targetRect.width / 2 : targetRect.top + targetRect.height / 2;

		const popoverStart = isHorizontal ? popoverRect.left : popoverRect.top;
		const popoverSize = isHorizontal ? popoverRect.width : popoverRect.height;

		const offset = Math.max(minOffset, Math.min(targetCenter - popoverStart, popoverSize - minOffset));

		return { side, offset };
	}

	private applyArrowStyles(arrowEl: HTMLElement, { side, offset }: ArrowConfig): void {
		Object.assign(arrowEl.style, { top: '', bottom: '', left: '', right: '', transform: '' });

		const styles: Record<ArrowSide, Record<string, string>> = {
			top: { top: '0', left: `${offset}px`, transform: 'translate(-50%, -100%)' },
			bottom: { bottom: '0', left: `${offset}px`, transform: 'translate(-50%, 100%)' },
			left: { left: '0', top: `${offset}px`, transform: 'translate(-100%, -50%)' },
			right: { right: '0', top: `${offset}px`, transform: 'translate(100%, -50%)' },
		};

		Object.assign(arrowEl.style, styles[side]);
		this.cdr.detectChanges();
	}

	// ==================== OVERLAY ====================

	private createOverlay(): void {
		if (!this.targetElement) return;

		const isMobile = this.isMobile();
		const positionStrategy = isMobile ? this.createMobileStrategy() : this.createDesktopStrategy();

		this.overlayRef = this.overlay.create({
			positionStrategy,
			scrollStrategy: isMobile ? this.overlay.scrollStrategies.block() : this.overlay.scrollStrategies.reposition(),
			hasBackdrop: this.showBackdrop() || isMobile,
			backdropClass: this.getBackdropClasses(),
			panelClass: this.getPanelClasses(),
			usePopover: false,
			width: this.getWidth(),
			minWidth: isMobile ? undefined : this.minWidth(),
			maxWidth: this.getMaxWidth(),
		});

		this.setupOverlayListeners(positionStrategy, isMobile);

		this.portal = new TemplatePortal(this.popoverTemplate(), this.viewContainerRef);
		this.overlayRef.attach(this.portal);

		if (this.focusOnOpen() && this.role() !== 'tooltip') {
			requestAnimationFrame(() => this.focusPopover());
		}
	}

	private setupOverlayListeners(strategy: unknown, isMobile: boolean): void {
		if (!this.overlayRef) return;

		if (!isMobile && strategy instanceof FlexibleConnectedPositionStrategy) {
			this.overlaySubscriptions.add(strategy.positionChanges.subscribe(change => {
				this.currentPosition.set(this.mapPosition(change.connectionPair));
				this.updateArrow();
			}));
		} else if (isMobile) {
			this.currentPosition.set('bottom');
		}

		if (this.showBackdrop() || isMobile) {
			this.overlaySubscriptions.add(this.overlayRef.backdropClick().subscribe(() => {
				if (this.closeOnBackdropClick()) this.hide();
			}));
		}

		if (this.closeOnOutsideClick() && !this.showBackdrop() && !isMobile) {
			this.overlaySubscriptions.add(this.overlayRef.outsidePointerEvents().subscribe(event => {
				if (!this.isEventFromTarget(event)) this.hide();
			}));
		}
	}

	private isEventFromTarget(event: Event): boolean {
		const target = this.targetElement;
		if (!target) {
			return false;
		}

		return event.composedPath().includes(target);
	}

	private destroyOverlay(): void {
		this.overlaySubscriptions.unsubscribe();
		this.overlaySubscriptions = new Subscription();
		this.overlayRef?.dispose();
		this.overlayRef = null;
		this.portal = null;
	}

	private createDesktopStrategy(): FlexibleConnectedPositionStrategy {
		return this.overlay
			.position()
			.flexibleConnectedTo(this.targetElement!)
			.withPositions(this.getPositions())
			.withPush(false)
			.withViewportMargin(this.viewportMargin())
			.withFlexibleDimensions(false)
			.withGrowAfterOpen(false);
	}

	private createMobileStrategy(): GlobalPositionStrategy {
		const strategy = this.overlay.position().global().centerHorizontally();
		return this.mobileDisplayMode() === 'center' ? strategy.centerVertically() : strategy.bottom('0');
	}

	private getPositions(): ConnectedPosition[] {
		const off = this.offset();
		const positions: ConnectedPosition[] = [];
		const preferred = this.position();

		const add = (dir: PopoverPosition) => this.addPositions(positions, dir, off);

		add(preferred);
		add(this.getOpposite(preferred));
		this.getPerpendicular(preferred).forEach(add);

		return positions;
	}

	private addPositions(arr: ConnectedPosition[], dir: PopoverPosition, offset: number): void {
		const configs: Record<Exclude<PopoverPosition, 'auto'>, ConnectedPosition[]> = {
			bottom: [
				{ originX: 'center', originY: 'bottom', overlayX: 'center', overlayY: 'top', offsetY: offset },
				{ originX: 'start', originY: 'bottom', overlayX: 'start', overlayY: 'top', offsetY: offset },
				{ originX: 'end', originY: 'bottom', overlayX: 'end', overlayY: 'top', offsetY: offset },
			],
			top: [
				{ originX: 'center', originY: 'top', overlayX: 'center', overlayY: 'bottom', offsetY: -offset },
				{ originX: 'start', originY: 'top', overlayX: 'start', overlayY: 'bottom', offsetY: -offset },
				{ originX: 'end', originY: 'top', overlayX: 'end', overlayY: 'bottom', offsetY: -offset },
			],
			right: [
				{ originX: 'end', originY: 'center', overlayX: 'start', overlayY: 'center', offsetX: offset },
				{ originX: 'end', originY: 'top', overlayX: 'start', overlayY: 'top', offsetX: offset },
				{ originX: 'end', originY: 'bottom', overlayX: 'start', overlayY: 'bottom', offsetX: offset },
			],
			left: [
				{ originX: 'start', originY: 'center', overlayX: 'end', overlayY: 'center', offsetX: -offset },
				{ originX: 'start', originY: 'top', overlayX: 'end', overlayY: 'top', offsetX: -offset },
				{ originX: 'start', originY: 'bottom', overlayX: 'end', overlayY: 'bottom', offsetX: -offset },
			],
		};

		if (dir === 'auto') {
			(['bottom', 'top', 'right', 'left'] as const).forEach(d => arr.push(...configs[d]));
		} else {
			arr.push(...configs[dir]);
		}
	}

	private mapPosition(pair: ConnectedPosition): PopoverPosition {
		if (pair.overlayY === 'top' && pair.originY === 'bottom') return 'bottom';
		if (pair.overlayY === 'bottom' && pair.originY === 'top') return 'top';
		if (pair.overlayX === 'start' && pair.originX === 'end') return 'right';
		if (pair.overlayX === 'end' && pair.originX === 'start') return 'left';
		return 'bottom';
	}

	// ==================== HELPERS ====================

	private getBackdropClasses(): string[] {
		return this.isMobile() ? ['ui-popover-backdrop', 'ui-popover-backdrop--mobile'] : ['ui-popover-backdrop'];
	}

	private getPanelClasses(): string[] {
		const classes = ['ui-popover-panel'];
		if (this.panelClass()) classes.push(this.panelClass());

		if (this.isMobile()) {
			classes.push('ui-popover-panel--mobile');
			classes.push(`ui-popover-panel--${this.mobileDisplayMode()}`);
			if (this.mobileFullWidth()) classes.push('ui-popover-panel--full-width');
		}

		return classes;
	}

	private getWidth(): string | number | undefined {
		if (!this.isMobile()) return undefined;
		if (this.mobileFullWidth()) return '100%';
		return this.mobileDisplayMode() === 'center' ? this.mobileWidth() : '100%';
	}

	private getMaxWidth(): string | number {
		if (!this.isMobile()) return this.maxWidth();
		if (this.mobileFullWidth()) return '100%';
		return this.mobileDisplayMode() === 'center' ? this.mobileMaxWidth() : '100%';
	}

	private focusPopover(): void {
		const popoverEl = this.getPopoverElement();
		if (!popoverEl) return;

		popoverEl.focus({ preventScroll: true });
	}

	private restoreFocus(): void {
		this.overlayEnvironment.restoreFocus(this.previouslyFocusedElement);
		this.previouslyFocusedElement = null;
	}

	private lockMobileBodyScroll(): void {
		if (this.releaseMobileScrollLock) {
			return;
		}

		this.releaseMobileScrollLock = this.overlayEnvironment.lockBodyScroll();
	}

	private unlockMobileBodyScroll(): void {
		if (!this.releaseMobileScrollLock) {
			return;
		}

		this.releaseMobileScrollLock();
		this.releaseMobileScrollLock = null;
	}

	private checkMobile(): void {
		if (this.mobileEnabled()) {
			this.isMobile.set(this.viewportRuler.getViewportSize().width < this.mobileBreakpoint());
		}
	}

	private initResizeObserver(): void {
		this.releaseBodyResizeObserver = this.overlayEnvironment.observeBodyResize(() => {
			this.checkMobile();
			if (this.isOpen() && !this.loading()) {
				this.recalculateLayout();
			}
		});
	}

	// ==================== EVENT HANDLERS ====================

	@HostListener('window:resize')
	onResize(): void {
		this.checkMobile();
		if (this.isOpen() && !this.loading()) {
			this.recalculateLayout();
		}
	}

	@HostListener('window:scroll')
	onScroll(): void {
		if (this.isOpen() && !this.isMobile() && !this.loading()) {
			this.updateArrow();
		}
	}

	@HostListener('document:keydown.escape')
	onEscape(): void {
		if (this.isOpen() && this.closeOnEscape()) {
			this.hide();
		}
	}
}
