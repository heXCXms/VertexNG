import { Component, input, ChangeDetectionStrategy } from '@angular/core';

import { MessageModule } from 'primeng/message';

export type MessageSeverity = 'success' | 'info' | 'warn' | 'error' | 'secondary' | 'contrast';

@Component({
  selector: 'ui-message',
  standalone: true,
  imports: [MessageModule],
  templateUrl: './ui-message.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-message.component.scss'
})
export class UiMessageComponent {
  severity = input<MessageSeverity>('info');
  text = input<string>('');
  icon = input<string>('');
  closable = input<boolean>(false);
  styleClass = input<string>('');
}
