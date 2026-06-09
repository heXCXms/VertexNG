import { Component, input, output, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MenuModule, Menu } from 'primeng/menu';
import { ButtonModule } from 'primeng/button';
import { MenuItem } from 'primeng/api';

@Component({
  selector: 'ui-menu',
  standalone: true,
  imports: [CommonModule, MenuModule, ButtonModule],
  template: `
    @if (popup()) {
      <p-button
        [label]="triggerLabel()"
        [icon]="triggerIcon()"
        [severity]="triggerVariant()"
        [outlined]="triggerOutlined()"
        [rounded]="triggerRounded()"
        [text]="triggerText()"
        (onClick)="toggle($event)"
      />
    }

    <p-menu
      #menu
      [model]="items()"
      [popup]="popup()"
      [appendTo]="appendTo()"
      [styleClass]="styleClass()"
      (onShow)="onShowEvent()"
      (onHide)="onHideEvent()"
    />
  `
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
