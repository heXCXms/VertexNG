import { ChangeDetectionStrategy, Component, Injectable, computed, inject, input, signal } from '@angular/core';

export type ToastSeverity = 'success' | 'info' | 'warn' | 'error' | 'secondary' | 'contrast';
export type ToastPosition = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center' | 'bottom-center' | 'center';

export interface ToastOptions {
  severity?: ToastSeverity;
  summary?: string;
  detail?: string;
  life?: number;
  sticky?: boolean;
  closable?: boolean;
  icon?: string;
  key?: string;
}

@Injectable({
  providedIn: 'root'
})
export class UiToastService {
  private readonly messages = signal<(ToastOptions & {id: number})[]>([]);
  readonly activeMessages = computed(() => this.messages());
  private nextId = 0;

  show(options: ToastOptions): void {
    const message = {
      id: this.nextId++,
      severity: options.severity || 'info',
      summary: options.summary || '',
      detail: options.detail || '',
      life: options.life || 3000,
      sticky: options.sticky || false,
      closable: options.closable !== false,
      icon: options.icon,
      key: options.key
    };

    this.messages.update(messages => [...messages, message]);

    if (!message.sticky) {
      setTimeout(() => this.remove(message.id), message.life);
    }
  }

  success(summary: string, detail?: string, life?: number): void {
    this.show({ severity: 'success', summary, detail, life });
  }

  info(summary: string, detail?: string, life?: number): void {
    this.show({ severity: 'info', summary, detail, life });
  }

  warn(summary: string, detail?: string, life?: number): void {
    this.show({ severity: 'warn', summary, detail, life });
  }

  error(summary: string, detail?: string, life?: number): void {
    this.show({ severity: 'error', summary, detail, life });
  }

  clear(key?: string): void {
    this.messages.update(messages => key ? messages.filter(message => message.key !== key) : []);
  }

  remove(id: number): void {
    this.messages.update(messages => messages.filter(message => message.id !== id));
  }
}

@Component({
  selector: 'ui-toast',
  standalone: true,
  templateUrl: './ui-toast.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-toast.component.scss'
})
export class UiToastComponent {
  protected readonly toastService = inject(UiToastService);
  position = input<ToastPosition>('top-right');
  key = input<string>('');
  preventDuplicates = input<boolean>(false);
  styleClass = input<string>('');

  messages = computed(() => {
    const key = this.key();
    return key ? this.toastService.activeMessages().filter(message => message.key === key) : this.toastService.activeMessages();
  });
}
