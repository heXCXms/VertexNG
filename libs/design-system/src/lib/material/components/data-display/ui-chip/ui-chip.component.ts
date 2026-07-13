import { UiIconComponent } from '../ui-icon/ui-icon.component';
import { ChangeDetectionStrategy, Component, computed, input, model, output } from '@angular/core';

export type ChipSeverity = 'primary' | 'success' | 'info' | 'warn' | 'danger' | 'secondary';
export type ChipSize = 'small' | 'normal' | 'large';

interface ChipView {
  alt: string;
  ariaDisabled: 'true' | null;
  ariaLabel: string;
  ariaPressed: boolean | null;
  className: string;
  disabled: boolean;
  icon: string;
  image: string;
  label: string;
  removable: boolean;
  removeAriaLabel: string;
  role: 'button' | null;
  tabIndex: 0 | null;
}

@Component({
  selector: 'ui-chip',
  standalone: true,
  imports: [UiIconComponent],
  templateUrl: './ui-chip.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-chip.component.scss'
})
export class UiChipComponent {
  label = input<string>('');
  icon = input<string>('');
  image = input<string>('');
  alt = input<string>('');
  removable = input<boolean>(false);
  selectable = input<boolean>(false);
  disabled = input<boolean>(false);
  severity = input<ChipSeverity>('primary');
  size = input<ChipSize>('normal');
  styleClass = input<string>('');
  ariaLabel = input<string>('');
  removeAriaLabel = input<string>('');
  selected = model<boolean>(false);

  remove = output<Event>();
  chipClick = output<Event>();
  selectionChange = output<boolean>();

  protected readonly chipView = computed<ChipView>(() => {
    const disabled = this.disabled();
    const label = this.label();
    const selectable = this.selectable();
    const selected = this.selected();

    return {
      alt: this.alt(),
      ariaDisabled: disabled ? 'true' : null,
      ariaLabel: this.ariaLabel() || label || 'Chip',
      ariaPressed: selectable ? selected : null,
      className: [
        `chip-${this.severity() || 'primary'}`,
        `chip-size-${this.size()}`,
        selectable ? 'is-selectable' : '',
        selected ? 'is-selected' : '',
        disabled ? 'is-disabled' : '',
        this.styleClass()
      ].filter(Boolean).join(' '),
      disabled,
      icon: this.icon(),
      image: this.image(),
      label,
      removable: this.removable(),
      removeAriaLabel: this.removeAriaLabel() || `Remove ${label || 'chip'}`,
      role: selectable ? 'button' : null,
      tabIndex: selectable && !disabled ? 0 : null
    };
  });

  onRemoveEvent(event: Event): void {
    event.stopPropagation();
    if (this.disabled()) {
      event.preventDefault();
      return;
    }

    this.remove.emit(event);
  }

  onChipClick(event: Event): void {
    if (this.disabled()) {
      event.preventDefault();
      return;
    }

    this.chipClick.emit(event);
    if (this.selectable()) {
      this.toggleSelected();
    }
  }

  onChipKeydown(event: KeyboardEvent): void {
    if (!this.selectable() || this.disabled()) {
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.chipClick.emit(event);
      this.toggleSelected();
    }
  }

  private toggleSelected(): void {
    const next = !this.selected();
    this.selected.set(next);
    this.selectionChange.emit(next);
  }
}
