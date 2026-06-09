import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ChipModule } from 'primeng/chip';

@Component({
  selector: 'ui-chip',
  standalone: true,
  imports: [CommonModule, ChipModule],
  template: `
    <p-chip
      [label]="label()"
      [icon]="icon()"
      [image]="image()"
      [alt]="alt()"
      [removable]="removable()"
      [styleClass]="chipClass()"
      (onRemove)="onRemoveEvent($event)"
    />
  `,
  styles: [`
    :host {
      display: inline-flex;
    }

    ::ng-deep {
      .chip-success {
        background: greenyellow !important;
        color: green !important;
      }
      .chip-info {
        background: cornflowerblue !important;
        color: blue !important;
      }
      .chip-warn {
        background: yellowgreen !important;
        color: yellow !important;
      }
      .chip-danger {
        background: indianred !important;
        color: red !important;
      }
      .chip-secondary {
        background: white !important;
        color: #64748b !important;
      }
    }
  `]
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
