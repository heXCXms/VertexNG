import { Component, input, signal, computed, ChangeDetectionStrategy } from '@angular/core';

import { AvatarModule } from 'primeng/avatar';
import { AvatarGroupModule } from 'primeng/avatargroup';
import { SkeletonModule } from 'primeng/skeleton';

export type AvatarSize = 'normal' | 'large' | 'xlarge';
export type AvatarShape = 'square' | 'circle';

@Component({
  selector: 'ui-avatar',
  standalone: true,
  imports: [AvatarModule, AvatarGroupModule, SkeletonModule],
  templateUrl: './ui-avatar.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-avatar.component.scss'
})
export class UiAvatarComponent {
  // Image source
  image = input<string>('');
  alt = input<string>('Avatar');

  // Fallback options
  icon = input<string>('');
  label = input<string>('');
  fallbackIcon = input<string>('pi pi-user');
  fallbackLabel = input<string>('');

  // Appearance
  size = input<AvatarSize>('normal');
  shape = input<AvatarShape>('circle');
  styleClass = input<string>('');
  style = input<any>({});

  // Badge
  badge = input<string>('');
  badgeIcon = input<string>('');
  badgeSeverity = input<'primary' | 'success' | 'info' | 'warn' | 'danger'>('primary');

  // Loading state (external)
  loading = input<boolean>(false);

  // Internal state
  imageLoading = signal<boolean>(true);
  imageError = signal<boolean>(false);

  skeletonSize = computed(() => {
    const sizeMap: Record<AvatarSize, string> = {
      'normal': '2rem',
      'large': '3rem',
      'xlarge': '4rem'
    };
    return sizeMap[this.size()];
  });

  imageSizeValue = computed(() => {
    const sizeMap: Record<AvatarSize, string> = {
      'normal': '2rem',
      'large': '3rem',
      'xlarge': '4rem'
    };
    return sizeMap[this.size()];
  });

  badgeClass = computed(() => {
    return this.badgeSeverity();
  });

  constructor() {
    // Reset loading state when image changes
  }

  onImageLoad(): void {
    this.imageLoading.set(false);
    this.imageError.set(false);
  }

  onImageLoadError(): void {
    this.imageLoading.set(false);
    this.imageError.set(true);
  }
}
