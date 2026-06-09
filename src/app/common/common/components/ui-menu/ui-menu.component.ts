import { Component, input, output, ViewChild, ChangeDetectionStrategy } from '@angular/core';

import { MenuModule, Menu } from 'primeng/menu';
import { ButtonModule } from 'primeng/button';
import { MenuItem } from 'primeng/api';

@Component({
  selector: 'ui-menu',
  standalone: true,
  imports: [MenuModule, ButtonModule],
  templateUrl: './ui-menu.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-menu.component.scss'
})
export class UiMenuComponent {
  @ViewChild('menu') menu!: Menu;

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

  toggle(event: Event): void {
    this.menu.toggle(event);
  }

  onShowEvent(): void {
    this.show.emit();
  }

  onHideEvent(): void {
    this.hide.emit();
  }
}
