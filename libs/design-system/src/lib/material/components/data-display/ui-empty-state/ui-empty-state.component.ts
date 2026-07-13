import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { UiIconComponent } from '../ui-icon/ui-icon.component';

@Component({
  selector: 'ui-empty-state',
  standalone: true,
  imports: [UiIconComponent],
  templateUrl: './ui-empty-state.component.html',
  styleUrl: './ui-empty-state.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiEmptyStateComponent {
  title = input('Nothing here yet');
  description = input('There is no content to display.');
  icon = input('inbox');
}
