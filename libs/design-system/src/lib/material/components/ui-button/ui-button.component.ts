import { Component, computed, input, output, ChangeDetectionStrategy } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';

export type ButtonVariant = 'success' | 'info' | 'warn' | 'danger' | 'help' | 'primary' | 'secondary' | 'contrast' | null | undefined;
export type ButtonSize = 'small' | 'large' | undefined;

@Component({
  selector: 'ui-button',
  standalone: true,
  imports: [MatButtonModule, MatProgressSpinnerModule, MatTooltipModule],
  templateUrl: './ui-button.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-button.component.scss'
})
export class UiButtonComponent {
  label = input<string>('');
  icon = input<string>('');
  iconPos = input<'left' | 'right' | 'top' | 'bottom'>('left');
  variant = input<ButtonVariant>('primary');
  size = input<ButtonSize>(undefined);
  outlined = input<boolean>(false);
  text = input<boolean>(false);
  rounded = input<boolean>(false);
  raised = input<boolean>(false);
  disabled = input<boolean>(false);
  loading = input<boolean>(false);
  loadingIcon = input<string>('pi pi-spinner pi-spin');
  badge = input<string>('');
  badgeSeverity = input<ButtonVariant>('info');
  tooltip = input<string>('');
  tooltipPosition = input<'top' | 'bottom' | 'left' | 'right'>('top');

  onClick = output<Event>();

  materialTooltipPosition = computed(() => {
    const position = this.tooltipPosition();
    if (position === 'top') return 'above';
    if (position === 'bottom') return 'below';
    return position;
  });
}
