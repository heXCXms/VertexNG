import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type UiBadgeSeverity = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

@Component({
  selector: 'ui-badge',
  standalone: true,
  templateUrl: './ui-badge.component.html',
  styleUrl: './ui-badge.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiBadgeComponent {
  severity = input<UiBadgeSeverity>('neutral');
  size = input<'small' | 'medium'>('medium');
  dot = input(false);
  ariaLabel = input('');
}
