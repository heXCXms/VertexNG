import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DesignSystemIconName } from '../../../../assets/icon-registry';
import { IconRegistry } from '../../../../registry/icon-registry.service';

export type UiIconSize = 'small' | 'medium' | 'large' | 'xlarge' | number;
export type UiIconTone = 'inherit' | 'muted' | 'primary' | 'success' | 'warn' | 'danger' | 'info';

@Component({
  selector: 'ui-icon',
  standalone: true,
  templateUrl: './ui-icon.component.html',
  styleUrl: './ui-icon.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiIconComponent {
  private readonly iconRegistry = inject(IconRegistry);

  readonly name = input.required<DesignSystemIconName | string>();
  readonly label = input<string>('');
  readonly ariaLabel = input<string>('');
  readonly size = input<UiIconSize>('medium');
  readonly tone = input<UiIconTone>('inherit');
  readonly decorative = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly loading = input<boolean>(false);
  readonly styleClass = input<string>('');

  readonly src = computed(() => this.iconRegistry.path(this.name()));
  readonly pixelSize = computed(() => this.resolveSize(this.size()));
  readonly accessibleLabel = computed(() => (this.ariaLabel() || this.label()).trim());
  readonly isDecorative = computed(() => this.decorative() || !this.accessibleLabel());
  readonly iconClasses = computed(() => [
    `ui-icon--${this.tone()}`,
    this.disabled() ? 'ui-icon--disabled' : '',
    this.loading() ? 'ui-icon--loading' : '',
    this.styleClass()
  ].filter(Boolean).join(' '));

  private resolveSize(size: UiIconSize): number {
    if (typeof size === 'number') {
      return Math.max(12, size);
    }

    const sizes: Record<Exclude<UiIconSize, number>, number> = {
      small: 16,
      medium: 20,
      large: 24,
      xlarge: 32
    };

    return sizes[size];
  }
}
