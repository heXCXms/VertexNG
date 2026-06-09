import { Component, input, output, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ImageModule } from 'primeng/image';
import { SkeletonModule } from 'primeng/skeleton';

@Component({
  selector: 'ui-image',
  standalone: true,
  imports: [CommonModule, ImageModule, SkeletonModule],
  template: `
    <div
      class="ui-image-container"
      [style.width]="width()"
      [style.height]="height()"
      [style.aspectRatio]="aspectRatio()"
    >
      <!-- Skeleton Loader -->
      @if (loading() || imageLoading()) {
        <div class="ui-image-skeleton">
          <p-skeleton
            width="100%"
            height="100%"
            [animation]="skeletonAnimation()"
          />
          @if (showLoadingIcon()) {
            <div class="ui-image-loading-icon">
              <i class="pi pi-image"></i>
            </div>
          }
        </div>
      }

      <!-- Error State -->
      @if (imageError() && !loading()) {
        <div class="ui-image-error" [style.background]="errorBackground()">
          <i [class]="errorIcon()"></i>
          @if (errorMessage()) {
            <span>{{ errorMessage() }}</span>
          }
        </div>
      }

      <!-- Actual Image -->
      @if (!loading() && !imageError()) {
        <div class="ui-image-wrapper" [class.hidden]="imageLoading()">
          @if (preview()) {
            <p-image
              [src]="src()"
              [alt]="alt()"
              [width]="width()"
              [height]="height()"
              [preview]="true"
              [previewImageSrc]="previewSrc() || src()"
              [styleClass]="styleClass()"
              (onShow)="onPreviewShow.emit()"
              (onHide)="onPreviewHide.emit()"
            >
              <ng-template pTemplate="indicator">
                <i [class]="indicatorIcon()"></i>
              </ng-template>
              <ng-template pTemplate="image">
                <img
                  [src]="src()"
                  [alt]="alt()"
                  [style.width]="width()"
                  [style.height]="height()"
                  [style.objectFit]="objectFit()"
                  [style.borderRadius]="borderRadius()"
                  (load)="onImageLoad()"
                  (error)="onImageError()"
                />
              </ng-template>
            </p-image>
          } @else {
            <img
              [src]="src()"
              [alt]="alt()"
              [style.width]="'100%'"
              [style.height]="'100%'"
              [style.objectFit]="objectFit()"
              [style.borderRadius]="borderRadius()"
              [class]="styleClass()"
              (load)="onImageLoad()"
              (error)="onImageError()"
            />
          }
        </div>
      }

      <!-- Caption -->
      @if (caption() && !imageLoading() && !imageError()) {
        <div class="ui-image-caption">
          {{ caption() }}
        </div>
      }
    </div>
  `,
  styles: [`
    .ui-image-container {
      position: relative;
      display: inline-flex;
      flex-direction: column;
      overflow: hidden;

      .ui-image-skeleton {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        display: flex;
        align-items: center;
        justify-content: center;

        .ui-image-loading-icon {
          position: absolute;
          color: #64748b;
          font-size: 2rem;
          opacity: 0.5;
        }
      }

      .ui-image-error {
        position: absolute;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        color: #64748b;
        background: white;

        i {
          font-size: 2rem;
          opacity: 0.5;
        }

        span {
          font-size: 0.875rem;
        }
      }

      .ui-image-wrapper {
        width: 100%;
        height: 100%;

        &.hidden {
          visibility: hidden;
          position: absolute;
        }

        img {
          display: block;
        }

        ::ng-deep {
          .p-image {
            display: block;
            width: 100%;
            height: 100%;
          }

          .p-image-preview-indicator {
            background: rgba(0, 0, 0, 0.5);
            color: white;
          }
        }
      }

      .ui-image-caption {
        padding: 0.5rem;
        font-size: 0.875rem;
        color: #64748b;
        text-align: center;
        background: white;
      }
    }
  `]
})
export class UiImageComponent {
  // Image source
  src = input.required<string>();
  alt = input<string>('Image');
  previewSrc = input<string>('');

  // Dimensions
  width = input<string>('100%');
  height = input<string>('auto');
  aspectRatio = input<string>('');
  objectFit = input<'cover' | 'contain' | 'fill' | 'none' | 'scale-down'>('cover');
  borderRadius = input<string>('0');

  // Preview
  preview = input<boolean>(false);
  indicatorIcon = input<string>('pi pi-search-plus');

  // Loading & Error
  loading = input<boolean>(false);
  skeletonAnimation = input<'wave' | 'none'>('wave');
  showLoadingIcon = input<boolean>(true);
  errorIcon = input<string>('pi pi-image');
  errorMessage = input<string>('');
  errorBackground = input<string>('white');

  // Caption
  caption = input<string>('');

  // Style
  styleClass = input<string>('');

  // Outputs
  onLoad = output<void>();
  onError = output<void>();
  onPreviewShow = output<void>();
  onPreviewHide = output<void>();

  // Internal state
  imageLoading = signal<boolean>(true);
  imageError = signal<boolean>(false);

  constructor() {
    // Reset states when src changes
    effect(() => {
      const currentSrc = this.src();
      if (currentSrc) {
        this.imageLoading.set(true);
        this.imageError.set(false);
      }
    });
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
}
