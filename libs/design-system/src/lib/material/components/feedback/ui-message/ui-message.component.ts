import { UiIconComponent } from '../../data-display/ui-icon/ui-icon.component';
import { ChangeDetectionStrategy, Component, computed, effect, input, output, signal } from '@angular/core';

export type MessageSeverity = 'success' | 'info' | 'warn' | 'error' | 'secondary' | 'contrast';
export type MessageSize = 'small' | 'medium' | 'large';
export type MessageRole = 'status' | 'alert' | 'note';
export type MessageAriaLive = 'polite' | 'assertive' | 'off';

interface MessageView {
  ariaLive: MessageAriaLive;
  className: string;
  closeAriaLabel: string;
  closable: boolean;
  iconClass: string;
  role: MessageRole;
  text: string;
  visible: boolean;
}

@Component({
  selector: 'ui-message',
  standalone: true,
  imports: [UiIconComponent],
  templateUrl: './ui-message.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-message.component.scss'
})
export class UiMessageComponent {
  severity = input<MessageSeverity>('info');
  size = input<MessageSize>('medium');
  text = input<string>('');
  icon = input<string>('');
  closable = input<boolean>(false);
  styleClass = input<string>('');
  ariaLive = input<'polite' | 'assertive' | 'off' | 'auto'>('auto');
  role = input<MessageRole | 'auto'>('auto');
  closeAriaLabel = input<string>('Close message');

  closed = output<void>();

  protected readonly visible = signal(true);
  protected readonly messageView = computed<MessageView>(() => {
    const severity = this.severity();
    const role = this.resolvedRole(severity);

    return {
      ariaLive: this.resolvedAriaLive(role),
      className: [
        `message-${severity}`,
        `size-${this.size()}`,
        this.styleClass()
      ].filter(Boolean).join(' '),
      closeAriaLabel: this.closeAriaLabel(),
      closable: this.closable(),
      iconClass: this.icon() || this.defaultIcon(severity),
      role,
      text: this.text(),
      visible: this.visible()
    };
  });
  private readonly resetVisibilityOnContentChange = effect(() => {
    this.text();
    this.severity();
    this.visible.set(true);
  });

  close(): void {
    this.visible.set(false);
    this.closed.emit();
  }

  private defaultIcon(severity: MessageSeverity): string {
    const icons: Record<MessageSeverity, string> = {
      success: 'check-circle',
      info: 'info-circle',
      warn: 'exclamation-triangle',
      error: 'times-circle',
      secondary: 'info-circle',
      contrast: 'info-circle'
    };
    return icons[severity];
  }

  private resolvedRole(severity: MessageSeverity): MessageRole {
    const role = this.role();
    if (role !== 'auto') {
      return role;
    }

    return severity === 'error' || severity === 'warn' ? 'alert' : 'status';
  }

  private resolvedAriaLive(role: MessageRole): MessageAriaLive {
    const ariaLive = this.ariaLive();
    if (ariaLive !== 'auto') {
      return ariaLive;
    }

    return role === 'alert' ? 'assertive' : 'polite';
  }
}
