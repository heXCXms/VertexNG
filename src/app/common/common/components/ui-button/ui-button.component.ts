import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TooltipModule } from 'primeng/tooltip';

export type ButtonVariant = 'success' | 'info' | 'warn' | 'danger' | 'help' | 'primary' | 'secondary' | 'contrast' | null | undefined;
export type ButtonSize = 'small' | 'large' | undefined;

@Component({
  selector: 'ui-button',
  standalone: true,
  imports: [CommonModule, ButtonModule, TooltipModule],
  template: `
    <p-button
      [label]="label()"
      [icon]="icon()"
      [iconPos]="iconPos()"
      [severity]="variant()"
      [size]="size()"
      [outlined]="outlined()"
      [text]="text()"
      [rounded]="rounded()"
      [raised]="raised()"
      [disabled]="disabled()"
      [loading]="loading()"
      [loadingIcon]="loadingIcon()"
      [badge]="badge()"
      [badgeSeverity]="badgeSeverity()"
      [pTooltip]="tooltip()"
      [tooltipPosition]="tooltipPosition()"
      (onClick)="onClick.emit($event)"
    >
      <ng-content />
    </p-button>
  `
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
}
