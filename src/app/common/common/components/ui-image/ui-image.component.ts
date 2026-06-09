import { Component, input, output, signal, computed, effect, ChangeDetectionStrategy } from '@angular/core';

import { ImageModule } from 'primeng/image';
import { SkeletonModule } from 'primeng/skeleton';

@Component({
  selector: 'ui-image',
  standalone: true,
  imports: [ImageModule, SkeletonModule],
  templateUrl: './ui-image.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-image.component.scss'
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
