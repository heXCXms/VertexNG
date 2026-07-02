import { Component, input, ChangeDetectionStrategy } from '@angular/core';

export type MessageSeverity = 'success' | 'info' | 'warn' | 'error' | 'secondary' | 'contrast';

@Component({
  selector: 'ui-message',
  standalone: true,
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
