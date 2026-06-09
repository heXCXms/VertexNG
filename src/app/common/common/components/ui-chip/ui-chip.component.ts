import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';

import { ChipModule } from 'primeng/chip';

@Component({
  selector: 'ui-chip',
  standalone: true,
  imports: [ChipModule],
  templateUrl: './ui-chip.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-chip.component.scss'
})
export class UiChipComponent {
  label = input<string>('');
  icon = input<string>('');
  image = input<string>('');
  alt = input<string>('');
  removable = input<boolean>(false);
  severity = input<'primary' | 'success' | 'info' | 'warn' | 'danger' | 'secondary'>('primary');
  styleClass = input<string>('');

  remove = output<Event>();

  chipClass(): string {
    const classes = [this.styleClass()];
    if (this.severity() !== 'primary') {
      classes.push(`chip-${this.severity()}`);
    }
    return classes.join(' ');
  }

  onRemoveEvent(event: Event): void {
    this.remove.emit(event);
  }
}
