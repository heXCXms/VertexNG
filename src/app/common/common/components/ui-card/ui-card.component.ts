import { Component, input, ChangeDetectionStrategy } from '@angular/core';

import { CardModule } from 'primeng/card';

@Component({
  selector: 'ui-card',
  standalone: true,
  imports: [CardModule],
  templateUrl: './ui-card.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-card.component.scss'
})
export class UiCardComponent {
  header = input<string>('');
  subheader = input<string>('');
  styleClass = input<string>('');
  showHeader = input<boolean>(false);
  showFooter = input<boolean>(false);
}
