import { UiIconComponent } from '../ui-icon/ui-icon.component';
import { NgStyle } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, input, signal } from '@angular/core';

export type AvatarSize = 'small' | 'normal' | 'large' | 'xlarge';
export type AvatarShape = 'square' | 'circle';
export type AvatarBadgeSeverity = 'primary' | 'success' | 'info' | 'warn' | 'danger';
export type AvatarStyle = Record<string, string | number | null | undefined>;

const AVATAR_SIZE_MAP: Record<AvatarSize, string> = {
  small: '1.5rem',
  normal: '2rem',
  large: '3rem',
  xlarge: '4rem'
};

@Component({
  selector: 'ui-avatar',
  standalone: true,
  imports: [UiIconComponent, NgStyle],
  templateUrl: './ui-avatar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-avatar.component.scss'
})
export class UiAvatarComponent {
  image = input<string>('');
  alt = input<string>('Avatar');
  ariaLabel = input<string>('');

  icon = input<string>('');
  label = input<string>('');
  fallbackIcon = input<string>('user');
  fallbackLabel = input<string>('');

  size = input<AvatarSize>('normal');
  shape = input<AvatarShape>('circle');
  styleClass = input<string>('');
  style = input<AvatarStyle>({});

  badge = input<string>('');
  badgeIcon = input<string>('');
  badgeSeverity = input<AvatarBadgeSeverity>('primary');
  badgeAriaLabel = input<string>('');

  loading = input<boolean>(false);

  imageLoading = signal<boolean>(true);
  imageError = signal<boolean>(false);

  avatarSizeValue = computed(() => AVATAR_SIZE_MAP[this.size()]);

  avatarLabel = computed(() => {
    const baseLabel = this.ariaLabel() || (this.image() ? this.alt() : '') || this.label() || this.fallbackLabel() || this.alt() || 'Avatar';
    const badgeLabel = this.badgeAriaLabel();

    return badgeLabel ? `${baseLabel}, ${badgeLabel}` : baseLabel;
  });
  displayLabel = computed(() => (this.label() || this.fallbackLabel()).slice(0, 3).toUpperCase());

  fallbackClasses = computed(() => [
    `ui-avatar-fallback--${this.size()}`,
    this.shape() === 'circle' ? 'circle' : '',
    this.styleClass()
  ].filter(Boolean).join(' '));

  imageClasses = computed(() => [this.shape() === 'circle' ? 'circle' : ''].filter(Boolean).join(' '));
  skeletonClasses = computed(() => [this.shape() === 'circle' ? 'circle' : ''].filter(Boolean).join(' '));
  badgeClass = computed(() => this.badgeSeverity());
  badgeIconClass = computed(() => this.badgeSeverity());

  constructor() {
    effect(() => {
      const image = this.image();
      this.imageError.set(false);
      this.imageLoading.set(!!image);
    });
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
