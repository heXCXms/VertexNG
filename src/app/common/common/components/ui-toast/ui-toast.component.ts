import { Component, input, Injectable, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';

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
  private messageService = inject(MessageService);

  show(options: ToastOptions): void {
    this.messageService.add({
      severity: options.severity || 'info',
      summary: options.summary || '',
      detail: options.detail || '',
      life: options.life || 3000,
      sticky: options.sticky || false,
      closable: options.closable !== false,
      icon: options.icon,
      key: options.key
    });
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
    this.messageService.clear(key);
  }
}

@Component({
  selector: 'ui-toast',
  standalone: true,
  imports: [CommonModule, ToastModule],
  template: `
    <p-toast
      [position]="position()"
      [key]="key()"
      [preventOpenDuplicates]="preventDuplicates()"
      [styleClass]="styleClass()"
    />
  `
})
export class UiToastComponent {
  position = input<ToastPosition>('top-right');
  key = input<string>('');
  preventDuplicates = input<boolean>(false);
  styleClass = input<string>('');
}
