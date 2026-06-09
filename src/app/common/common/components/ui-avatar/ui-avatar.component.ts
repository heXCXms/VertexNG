import { Component, input, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AvatarModule } from 'primeng/avatar';
import { AvatarGroupModule } from 'primeng/avatargroup';
import { SkeletonModule } from 'primeng/skeleton';

export type AvatarSize = 'normal' | 'large' | 'xlarge';
export type AvatarShape = 'square' | 'circle';

@Component({
  selector: 'ui-avatar',
  standalone: true,
  imports: [CommonModule, AvatarModule, AvatarGroupModule, SkeletonModule],
  template: `
    <div class="ui-avatar-container">
      @if (loading() || imageLoading()) {
        <p-skeleton
          [shape]="shape() === 'circle' ? 'circle' : 'square'"
          [size]="skeletonSize()"
          [styleClass]="'ui-avatar-skeleton'"
        />
      }

      @if (!loading()) {
        @if (image() && !imageError()) {
          <div class="ui-avatar-image-wrapper" [class.hidden]="imageLoading()">
            <img
              [src]="image()"
              [alt]="alt()"
              class="ui-avatar-img"
              [class.circle]="shape() === 'circle'"
              [style.width]="imageSizeValue()"
              [style.height]="imageSizeValue()"
              (load)="onImageLoad()"
              (error)="onImageLoadError()"
            />
          </div>
        } @else if (icon()) {
          <p-avatar
            [icon]="icon()"
            [size]="size()"
            [shape]="shape()"
            [styleClass]="styleClass()"
            [style]="style()"
          />
        } @else if (label()) {
          <p-avatar
            [label]="label()"
            [size]="size()"
            [shape]="shape()"
            [styleClass]="styleClass()"
            [style]="style()"
          />
        } @else if (imageError()) {
          <p-avatar
            [icon]="fallbackIcon()"
            [label]="!fallbackIcon() ? fallbackLabel() : undefined"
            [size]="size()"
            [shape]="shape()"
            [styleClass]="styleClass() + ' ui-avatar-fallback'"
            [style]="style()"
          />
        }
      }

      @if (badge()) {
        <span class="ui-avatar-badge" [class]="badgeClass()">
          {{ badge() }}
        </span>
      }

      @if (badgeIcon()) {
        <span class="ui-avatar-badge-icon" [class]="badgeClass()">
          <i [class]="badgeIcon()"></i>
        </span>
      }
    </div>
  `,
  styles: [`
    .ui-avatar-container {
      position: relative;
      display: inline-flex;
      align-items: center;
      justify-content: center;

      .ui-avatar-skeleton {
        position: absolute;
        top: 0;
        left: 0;
      }

      .ui-avatar-image-wrapper {
        display: flex;

        &.hidden {
          visibility: hidden;
          position: absolute;
        }
      }

      .ui-avatar-img {
        object-fit: cover;

        &.circle {
          border-radius: 50%;
        }
      }

      .ui-avatar-fallback {
        background: white;
        color: #64748b;
      }

      .ui-avatar-badge,
      .ui-avatar-badge-icon {
        position: absolute;
        bottom: 0;
        right: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        min-width: 1.25rem;
        height: 1.25rem;
        padding: 0 0.25rem;
        border-radius: 50%;
        font-size: 0.75rem;
        font-weight: 600;
        background: #3b82f6;
        color: #1d4ed8;
        border: 2px solid white;
        transform: translate(25%, 25%);

        &.success { background: greenyellow; }
        &.info { background: blue; }
        &.warn { background: yellow; }
        &.danger { background: red; }
      }

      .ui-avatar-badge-icon {
        padding: 0.25rem;

        i { font-size: 0.625rem; }
      }
    }
  `]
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
