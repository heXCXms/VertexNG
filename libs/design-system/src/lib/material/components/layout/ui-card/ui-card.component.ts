import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

@Component({
  selector: 'ui-card',
  standalone: true,
  imports: [MatCardModule],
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
