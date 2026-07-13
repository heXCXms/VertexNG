import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'ui-skeleton',
  standalone: true,
  templateUrl: './ui-skeleton.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-skeleton.component.scss',
  host: {
    '[attr.aria-hidden]': 'true',
    '[class]': 'containerClass()',
    '[style.width]': 'resolvedWidth()',
    '[style.height]': 'resolvedHeight()',
    '[style.border-radius]': 'borderRadius() || null'
  }
})
export class UiSkeletonComponent {
  styleClass = input<string | undefined>(undefined);
  shape = input<string>('rectangle');
  animation = input<string>('wave');
  borderRadius = input<string | undefined>(undefined);
  size = input<string | undefined>(undefined);
  width = input<string>('100%');
  height = input<string>('1rem');

  protected readonly resolvedWidth = computed(() => this.size() || this.width());
  protected readonly resolvedHeight = computed(() => this.size() || this.height());
  protected readonly containerClass = computed(() =>
    [
      'ui-skeleton',
      this.shape() ? `ui-skeleton-${this.shape()}` : '',
      this.animation() !== 'none' && this.animation() ? `ui-skeleton-${this.animation()}` : '',
      this.styleClass()
    ].filter(Boolean).join(' ')
  );
}
