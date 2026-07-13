import { UiIconComponent } from '../ui-icon/ui-icon.component';
import { CdkTrapFocus } from '@angular/cdk/a11y';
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
  viewChild
} from '@angular/core';
import { createUiId } from '@vertexng/design-system-types';
import { UiOverlayEnvironment } from '../../shared/overlay-environment';

export interface GalleryItem {
  src: string;
  alt?: string;
  title?: string;
  description?: string;
  thumbnailSrc?: string;
  previewSrc?: string;
}

export type GalleryObjectFit = 'cover' | 'contain';
export type GalleryNavDirection = 'previous' | 'next';

interface GalleryRenderView {
  galleryId: string;
  rootClasses: string;
  ariaLabel: string;
  height: string;
  thumbnailHeight: string;
  objectFit: GalleryObjectFit;
  loading: boolean;
  disabled: boolean;
  loadingMessage: string;
  emptyMessage: string;
  hasItems: boolean;
  interactive: boolean;
  previewEnabled: boolean;
  showThumbnails: boolean;
  showIndicators: boolean;
  showItemDetails: boolean;
  currentIndex: number;
  itemCount: number;
  currentItem: GalleryItem | null;
  currentAlt: string;
  previewLabel: string;
  previewVisible: boolean;
  previewTitleId: string;
  previewDescriptionId: string;
  previewDescribedBy: string | null;
  canGoPrevious: boolean;
  canGoNext: boolean;
  items: readonly GalleryItem[];
}

@Component({
  selector: 'ui-gallery',
  standalone: true,
  imports: [UiIconComponent, CdkTrapFocus],
  templateUrl: './ui-gallery.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-gallery.component.scss'
})
export class UiGalleryComponent {
  private readonly overlayEnvironment = inject(UiOverlayEnvironment);
  private readonly destroyRef = inject(DestroyRef);
  private readonly previewDialog = viewChild<ElementRef<HTMLElement>>('previewDialog');
  private previouslyFocusedElement: HTMLElement | null = null;
  private releaseBodyScrollLock: (() => void) | null = null;
  private wasPreviewVisible = false;

  galleryId = input<string>(createUiId('ui-gallery'));
  items = input<GalleryItem[]>([]);
  ariaLabel = input<string>('Image gallery');
  height = input<string>('22rem');
  thumbnailHeight = input<string>('4.5rem');
  objectFit = input<GalleryObjectFit>('cover');
  showThumbnails = input<boolean>(true);
  showIndicators = input<boolean>(true);
  showItemDetails = input<boolean>(true);
  circular = input<boolean>(true);
  preview = input<boolean>(true);
  disabled = input<boolean>(false);
  loading = input<boolean>(false);
  loadingMessage = input<string>('Loading gallery');
  emptyMessage = input<string>('No images available');
  styleClass = input<string>('');

  activeIndex = model<number>(0);

  navigate = output<{ direction: GalleryNavDirection; index: number; item: GalleryItem }>();
  select = output<{ index: number; item: GalleryItem }>();
  previewShow = output<GalleryItem>();
  previewHide = output<void>();

  previewVisible = model<boolean>(false);
  readonly previewTitleId = computed(() => `${this.galleryId()}-preview-title`);
  readonly previewDescriptionId = computed(() => `${this.galleryId()}-preview-description`);

  readonly itemCount = computed(() => this.items().length);
  readonly hasItems = computed(() => this.itemCount() > 0);
  readonly currentIndex = computed(() => this.clampIndex(this.activeIndex()));
  readonly currentItem = computed(() => this.items()[this.currentIndex()] ?? null);
  readonly isInteractive = computed(() => this.hasItems() && !this.disabled() && !this.loading());
  readonly canGoPrevious = computed(() => this.isInteractive() && (this.circular() || this.currentIndex() > 0));
  readonly canGoNext = computed(() => this.isInteractive() && (this.circular() || this.currentIndex() + 1 < this.itemCount()));
  readonly rootClasses = computed(() => [
    'ui-gallery',
    this.disabled() ? 'is-disabled' : '',
    this.loading() ? 'is-loading' : '',
    this.styleClass()
  ].filter(Boolean).join(' '));
  readonly currentAlt = computed(() => this.currentItem()?.alt || this.currentItem()?.title || 'Gallery image');
  readonly previewLabel = computed(() => `Preview ${this.currentAlt()}`);
  readonly previewDescribedBy = computed(() => {
    const item = this.currentItem();

    return item?.description ? this.previewDescriptionId() : null;
  });
  readonly renderView = computed<GalleryRenderView>(() => ({
    galleryId: this.galleryId(),
    rootClasses: this.rootClasses(),
    ariaLabel: this.ariaLabel(),
    height: this.height(),
    thumbnailHeight: this.thumbnailHeight(),
    objectFit: this.objectFit(),
    loading: this.loading(),
    disabled: this.disabled(),
    loadingMessage: this.loadingMessage(),
    emptyMessage: this.emptyMessage(),
    hasItems: this.hasItems(),
    interactive: this.isInteractive(),
    previewEnabled: this.preview(),
    showThumbnails: this.showThumbnails(),
    showIndicators: this.showIndicators(),
    showItemDetails: this.showItemDetails(),
    currentIndex: this.currentIndex(),
    itemCount: this.itemCount(),
    currentItem: this.currentItem(),
    currentAlt: this.currentAlt(),
    previewLabel: this.previewLabel(),
    previewVisible: this.previewVisible(),
    previewTitleId: this.previewTitleId(),
    previewDescriptionId: this.previewDescriptionId(),
    previewDescribedBy: this.previewDescribedBy(),
    canGoPrevious: this.canGoPrevious(),
    canGoNext: this.canGoNext(),
    items: this.items()
  }));

  private readonly previewVisibilityEffect = effect(() => {
    const visible = this.previewVisible();
    const previewDialog = visible ? this.previewDialog()?.nativeElement : null;

    if (visible) {
      if (!this.wasPreviewVisible) {
        this.wasPreviewVisible = true;
        this.captureActiveElement();
        this.lockBodyScroll();

        const item = this.currentItem();
        if (item) {
          this.previewShow.emit(item);
        }
      }

      previewDialog?.focus({ preventScroll: true });
      return;
    }

    if (!this.wasPreviewVisible) {
      return;
    }

    this.wasPreviewVisible = false;
    this.unlockBodyScroll();
    this.restoreFocus();
    this.previewHide.emit();
  });

  constructor() {
    this.destroyRef.onDestroy(() => this.unlockBodyScroll());
  }

  selectIndex(index: number): void {
    if (!this.hasItems() || this.disabled() || this.loading()) {
      return;
    }

    const nextIndex = this.clampIndex(index);
    this.activeIndex.set(nextIndex);
    const item = this.currentItem();
    if (item) {
      this.select.emit({ index: nextIndex, item });
    }
  }

  goPrevious(): void {
    if (!this.canGoPrevious()) {
      return;
    }

    const nextIndex = this.currentIndex() === 0 ? this.itemCount() - 1 : this.currentIndex() - 1;
    this.selectIndex(nextIndex);
    this.emitNavigate('previous');
  }

  goNext(): void {
    if (!this.canGoNext()) {
      return;
    }

    const nextIndex = this.currentIndex() + 1 >= this.itemCount() ? 0 : this.currentIndex() + 1;
    this.selectIndex(nextIndex);
    this.emitNavigate('next');
  }

  showPreview(): void {
    const item = this.currentItem();
    if (!this.preview() || !item || this.disabled() || this.loading()) {
      return;
    }

    this.previewVisible.set(true);
  }

  hidePreview(): void {
    if (!this.previewVisible()) {
      return;
    }

    this.previewVisible.set(false);
  }

  @HostListener('keydown.arrowleft', ['$event'])
  onArrowLeft(event: Event): void {
    if (!this.isInteractive()) {
      return;
    }

    event.preventDefault();
    this.goPrevious();
  }

  @HostListener('keydown.arrowright', ['$event'])
  onArrowRight(event: Event): void {
    if (!this.isInteractive()) {
      return;
    }

    event.preventDefault();
    this.goNext();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.hidePreview();
  }

  onGalleryKeydown(event: KeyboardEvent): void {
    if (!this.isRootKeyboardEvent(event) || !this.isInteractive()) {
      return;
    }

    if (event.key === 'Home') {
      event.preventDefault();
      this.selectIndex(0);
      return;
    }

    if (event.key === 'End') {
      event.preventDefault();
      this.selectIndex(this.itemCount() - 1);
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.showPreview();
    }
  }

  onPreviewDialogKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.hidePreview();
    }
  }

  private emitNavigate(direction: GalleryNavDirection): void {
    const item = this.currentItem();
    if (item) {
      this.navigate.emit({ direction, index: this.currentIndex(), item });
    }
  }

  private isRootKeyboardEvent(event: KeyboardEvent): boolean {
    return event.currentTarget instanceof HTMLElement && event.composedPath()[0] === event.currentTarget;
  }

  private clampIndex(index: number): number {
    const count = this.itemCount();
    if (count === 0) {
      return 0;
    }

    return Math.min(Math.max(index, 0), count - 1);
  }

  private captureActiveElement(): void {
    this.previouslyFocusedElement = this.overlayEnvironment.captureActiveElement();
  }

  private restoreFocus(): void {
    this.overlayEnvironment.restoreFocus(this.previouslyFocusedElement);
    this.previouslyFocusedElement = null;
  }

  private lockBodyScroll(): void {
    if (this.releaseBodyScrollLock) {
      return;
    }

    this.releaseBodyScrollLock = this.overlayEnvironment.lockBodyScroll();
  }

  private unlockBodyScroll(): void {
    if (!this.releaseBodyScrollLock) {
      return;
    }

    this.releaseBodyScrollLock();
    this.releaseBodyScrollLock = null;
  }
}
