import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatTooltipModule, TooltipPosition } from '@angular/material/tooltip';

@Component({
  selector: 'ui-tooltip',
  standalone: true,
  imports: [MatTooltipModule],
  templateUrl: './ui-tooltip.component.html',
  styleUrl: './ui-tooltip.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiTooltipComponent {
  text = input.required<string>();
  position = input<TooltipPosition>('above');
  showDelay = input(250);
  hideDelay = input(0);
  disabled = input(false);
}
