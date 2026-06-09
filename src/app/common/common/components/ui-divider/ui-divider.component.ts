import { Component, input, ChangeDetectionStrategy } from '@angular/core';

import { DividerModule } from 'primeng/divider';

export type DividerLayout = 'horizontal' | 'vertical';
export type DividerType = 'solid' | 'dashed' | 'dotted';
export type DividerAlign = 'left' | 'center' | 'right' | 'top' | 'center' | 'bottom';

@Component({
  selector: 'ui-divider',
  standalone: true,
  imports: [DividerModule],
  templateUrl: './ui-divider.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-divider.component.scss'
})
export class UiDividerComponent {
  layout = input<DividerLayout>('horizontal');
  type = input<DividerType>('solid');
  align = input<DividerAlign>('center');
  label = input<string>('');
  styleClass = input<string>('');
}
