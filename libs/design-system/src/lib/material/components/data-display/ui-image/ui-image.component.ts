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
  output,
  signal,
  viewChild
} from '@angular/core';
import { createUiId } from '@vertexng/design-system-types';
import { UiOverlayEnvironment } from '../../shared/overlay-environment';

export type ImageObjectFit = 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
export type ImageSkeletonAnimation = 'wave' | 'none';

@Component({
  selector: 'ui-image',
  standalone: true,
  imports: [UiIconComponent, CdkTrapFocus],
  templateUrl: './ui-image.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-image.component.scss'
})
export class UiImageComponent {
  private readonly overlayEnvironment = inject(UiOverlayEnvironment);
  private readonly destroyRef = inject(DestroyRef);
  private readonly previewDialog = viewChild<ElementRef<HTMLElement>>('previewDialog');
  private previouslyFocusedElement: HTMLElement | null = null;
  private releaseBodyScrollLock: (() => void) | null = null;
  private wasPreviewVisible = false;

  imageId = input<string>(createUiId('ui-image'));
  src = input.required<string>();
  alt = input<string>('Image');
  ariaLabel = input<string>('');
  previewSrc = input<string>('');

  width = input<string>('100%');
  height = input<string>('auto');
  aspectRatio = input<string>('');
  objectFit = input<ImageObjectFit>('cover');
  borderRadius = input<string>('0');

  preview = input<boolean>(false);
  disabled = input<boolean>(false);
  indicatorIcon = input<string>('search-plus');
  previewAriaLabel = input<string>('');

  loading = input<boolean>(false);
  skeletonAnimation = input<ImageSkeletonAnimation>('wave');
  showLoadingIcon = input<boolean>(true);
  loadingLabel = input<string>('Loading image');
  errorIcon = input<string>('image');
  errorMessage = input<string>('');
  errorLabel = input<string>('');
  errorBackground = input<string>('var(--ds-surface-muted)');

  caption = input<string>('');

  styleClass = input<string>('');
  containerStyleClass = input<string>('');

  onLoad = output<void>();
  onError = output<void>();
  onPreviewShow = output<void>();
  onPreviewHide = output<void>();

  imageLoading = signal<boolean>(true);
  imageError = signal<boolean>(false);
  previewVisible = signal<boolean>(false);

  containerClasses = computed(() => [
    'ui-image-container',
    this.containerStyleClass()
  ].filter(Boolean).join(' '));
  imageClasses = computed(() => [
    'ui-image-img',
    this.styleClass()
  ].filter(Boolean).join(' '));
  skeletonClasses = computed(() => [
    'ui-image-skeleton-box',
    this.skeletonAnimation() === 'wave' ? 'wave' : ''
  ].filter(Boolean).join(' '));
  imageLabel = computed(() => this.ariaLabel() || this.alt() || this.caption() || 'Image');
  previewLabel = computed(() => this.previewAriaLabel() || `Preview ${this.imageLabel()}`);
  previewDialogId = computed(() => `${this.imageId()}-preview-dialog`);
  previewCaptionId = computed(() => `${this.imageId()}-preview-caption`);
  previewDescribedBy = computed(() => this.caption() ? this.previewCaptionId() : null);
  resolvedErrorLabel = computed(() => this.errorLabel() || this.errorMessage() || `Unable to load ${this.imageLabel()}`);
  resolvedErrorMessage = computed(() => this.errorMessage() || 'Image unavailable');

  constructor() {
    effect(() => {
      const currentSrc = this.src();
      this.imageLoading.set(!!currentSrc);
      this.imageError.set(!currentSrc);
    });

    effect(() => this.syncPreviewVisibility());

    this.destroyRef.onDestroy(() => this.unlockBodyScroll());
  }

  onImageLoad(): void {
    this.imageLoading.set(false);
    this.imageError.set(false);
    this.onLoad.emit();
  }

  onImageError(): void {
    this.imageLoading.set(false);
    this.imageError.set(true);
    this.onError.emit();
  }

  onPreviewClick(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (this.disabled() || this.loading() || this.imageLoading() || this.imageError()) {
      return;
    }

    this.captureActiveElement();
    this.previewVisible.set(true);
  }

  hidePreview(): void {
    if (!this.previewVisible()) {
      return;
    }

    this.previewVisible.set(false);
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.hidePreview();
  }

  onPreviewDialogKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.hidePreview();
    }
  }

  private captureActiveElement(): void {
    this.previouslyFocusedElement = this.overlayEnvironment.captureActiveElement();
  }

  private syncPreviewVisibility(): void {
    const visible = this.previewVisible();
    const previewDialog = visible ? this.previewDialog()?.nativeElement : null;

    if (visible) {
      if (!this.wasPreviewVisible) {
        this.wasPreviewVisible = true;
        this.lockBodyScroll();
        this.onPreviewShow.emit();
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
    this.onPreviewHide.emit();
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
