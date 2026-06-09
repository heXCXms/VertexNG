import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DividerModule } from 'primeng/divider';

export type DividerLayout = 'horizontal' | 'vertical';
export type DividerType = 'solid' | 'dashed' | 'dotted';
export type DividerAlign = 'left' | 'center' | 'right' | 'top' | 'center' | 'bottom';

@Component({
  selector: 'ui-divider',
  standalone: true,
  imports: [CommonModule, DividerModule],
  template: `
    <p-divider
      [layout]="layout()"
      [type]="type()"
      [align]="align()"
      [styleClass]="styleClass()"
    >
      @if (label()) {
        <span class="ui-divider-label">{{ label() }}</span>
      }
      <ng-content />
    </p-divider>
  `,
  styles: [`
    .ui-divider-label {
      font-size: 0.875rem;
      color: #64748b;
    }
  `]
})
export class UiDividerComponent {
  layout = input<DividerLayout>('horizontal');
  type = input<DividerType>('solid');
  align = input<DividerAlign>('center');
  label = input<string>('');
  styleClass = input<string>('');
}
