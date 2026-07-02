import { Component, input, output, signal, ChangeDetectionStrategy } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MenuItem } from '@angular-signal-form-design-system/design-system-types/interface/MenuItem';

@Component({
  selector: 'ui-menu',
  standalone: true,
  imports: [MatButtonModule, MatMenuModule],
  templateUrl: './ui-menu.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-menu.component.scss'
})
export class UiMenuComponent {
  items = input<MenuItem[]>([]);
  popup = input<boolean>(false);
  appendTo = input<string>('body');
  styleClass = input<string>('');

  // Trigger button options (for popup mode)
  triggerLabel = input<string>('');
  triggerIcon = input<string>('pi pi-ellipsis-v');
  triggerVariant = input<any>('secondary');
  triggerOutlined = input<boolean>(false);
  triggerRounded = input<boolean>(true);
  triggerText = input<boolean>(true);

  show = output<void>();
  hide = output<void>();
  open = signal(false);

  toggle(event: Event): void {
    this.open.update(value => !value);
    this.open() ? this.onShowEvent() : this.onHideEvent();
  }

  onShowEvent(): void {
    this.show.emit();
  }

  onHideEvent(): void {
    this.hide.emit();
  }
}
