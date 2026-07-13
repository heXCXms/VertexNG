import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'ui-spinner',
  standalone: true,
  imports: [MatProgressSpinnerModule],
  templateUrl: './ui-spinner.component.html',
  styleUrl: './ui-spinner.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiSpinnerComponent {
  size = input(24);
  strokeWidth = input(3);
  label = input('Loading');
  showLabel = input(false);
}
