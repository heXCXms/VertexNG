import { Component, computed, input, output, ChangeDetectionStrategy } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MenuItem } from '@angular-signal-form-design-system/design-system-types/interface/MenuItem';

export type ButtonVariant = 'success' | 'info' | 'warn' | 'danger' | 'help' | 'primary' | 'secondary' | 'contrast' | null | undefined;
export type ButtonSize = 'small' | 'large' | undefined;

@Component({
  selector: 'ui-split-button',
  standalone: true,
  imports: [MatButtonModule, MatMenuModule, MatTooltipModule],
  templateUrl: './ui-split-button.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-split-button.component.scss'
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

  splitButtonClass = computed(() => [
    this.menuStyleClass(),
    `variant-${this.variant() || 'primary'}`,
    this.size() ? `size-${this.size()}` : '',
    this.outlined() ? 'is-outlined' : '',
    this.text() ? 'is-text' : '',
    this.rounded() ? 'is-rounded' : '',
    this.raised() ? 'is-raised' : ''
  ].filter(Boolean).join(' '));

  materialTooltipPosition = computed(() => {
    const position = this.tooltipPosition();
    if (position === 'top') return 'above';
    if (position === 'bottom') return 'below';
    return position;
  });
}
