import { Component, input } from '@angular/core';

import { MessageModule } from 'primeng/message';

export type MessageSeverity = 'success' | 'info' | 'warn' | 'error' | 'secondary' | 'contrast';

@Component({
  selector: 'ui-message',
  standalone: true,
  imports: [MessageModule],
  template: `
    <p-message
      [severity]="severity()"
      [text]="text()"
      [icon]="icon()"
      [closable]="closable()"
      [styleClass]="styleClass()"
    >
      <ng-content />
    </p-message>
  `,
  styles: [`
    :host {
      display: block;
    }
  `]
})
export class UiMessageComponent {
  severity = input<MessageSeverity>('info');
  text = input<string>('');
  icon = input<string>('');
  closable = input<boolean>(false);
  styleClass = input<string>('');
}
