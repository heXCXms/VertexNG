import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { UiSpinnerComponent } from '../ui-spinner/ui-spinner.component';

@Component({
  selector: 'ui-loading-overlay',
  standalone: true,
  imports: [UiSpinnerComponent],
  templateUrl: './ui-loading-overlay.component.html',
  styleUrl: './ui-loading-overlay.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiLoadingOverlayComponent {
  loading = input(false);
  label = input('Loading');
}
