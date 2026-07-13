import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { UiIconComponent } from '../../data-display/ui-icon/ui-icon.component';

export type UiInlineBannerSeverity = 'info'|'success'|'warning'|'danger';

@Component({
  selector: 'ui-inline-banner',
  standalone: true,
  imports: [UiIconComponent],
  templateUrl: './ui-inline-banner.component.html',
  styleUrl: './ui-inline-banner.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiInlineBannerComponent {
  severity = input<UiInlineBannerSeverity>('info');
  title = input.required<string>();
  message = input('');
  icon = input('');
  actionLabel = input('');
  dismissible = input(false);
  action = output<void>();
  dismiss = output<void>();
  protected resolvedIcon():string {return this.icon()||({info:'info',success:'check-circle',warning:'warning',danger:'error'} as const)[this.severity()];}
}
