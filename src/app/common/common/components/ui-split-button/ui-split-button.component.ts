import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SplitButtonModule } from 'primeng/splitbutton';
import { TooltipModule } from 'primeng/tooltip';
import { MenuItem } from 'primeng/api';

export type ButtonVariant = 'success' | 'info' | 'warn' | 'danger' | 'help' | 'primary' | 'secondary' | 'contrast' | null | undefined;
export type ButtonSize = 'small' | 'large' | undefined;

@Component({
  selector: 'ui-split-button',
  standalone: true,
  imports: [CommonModule, SplitButtonModule, TooltipModule],
  template: `
    <p-splitbutton
      [label]="label()"
      [icon]="icon()"
      [model]="items()"
      [severity]="variant()"
      [size]="size()"
      [outlined]="outlined()"
      [text]="text()"
      [rounded]="rounded()"
      [raised]="raised()"
      [disabled]="disabled()"
      [menuStyleClass]="menuStyleClass()"
      [pTooltip]="tooltip()"
      [tooltipPosition]="tooltipPosition()"
      (onClick)="onClick.emit($event)"
      (onDropdownClick)="onDropdownClick.emit($event)"
    />
  `
})
export class UiSplitButtonComponent {
  label = input<string>('');
  icon = input<string>('');
  items = input<MenuItem[]>([]);
  variant = input<ButtonVariant>('primary');
  size = input<ButtonSize>(undefined);
  outlined = input<boolean>(false);
  text = input<boolean>(false);
  rounded = input<boolean>(false);
  raised = input<boolean>(false);
  disabled = input<boolean>(false);
  menuStyleClass = input<string>('');
  tooltip = input<string>('');
  tooltipPosition = input<'top' | 'bottom' | 'left' | 'right'>('top');

  onClick = output<Event>();
  onDropdownClick = output<Event>();
}
