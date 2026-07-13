import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, Injectable, TemplateRef, computed, contentChild, inject, input, signal } from '@angular/core';

import { createUiId } from '@vertexng/design-system-types';
import { Subscription } from 'rxjs';
import { uiDelayedValue } from '../../shared/delayed-value';

export type ToastSeverity = 'success' | 'info' | 'warn' | 'error' | 'secondary' | 'contrast';
export type ToastSeverityInput = ToastSeverity | 'danger' | (string & {});
export type ToastPosition = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left' | 'top-center' | 'bottom-center' | 'center';
export type ToastRole = 'status' | 'alert';
export type ToastAriaLive = 'polite' | 'assertive' | 'off';

export interface ToastOptions {
  severity?: ToastSeverityInput;
  summary?: string;
  detail?: string;
  life?: number;
  sticky?: boolean;
  closable?: boolean;
  icon?: string;
  key?: string;
  styleClass?: string;
  contentStyleClass?: string;
  closeAriaLabel?: string;
  role?: ToastRole;
  ariaLive?: ToastAriaLive;
}

export interface UiToastMessage extends ToastOptions {
  id?: number | string;
  data?: unknown;
}

export interface ToastMessage extends ToastOptions {
  id: number;
  severity: ToastSeverity;
  summary: string;
  detail: string;
  life: number;
  sticky: boolean;
  closable: boolean;
  closeAriaLabel: string;
  role: ToastRole;
  ariaLive: ToastAriaLive;
  remainingLife: number;
  data?: unknown;
  styleClass: string;
  contentStyleClass: string;
}

export type ToastCloseFn = (event?: Event) => void;

export interface ToastHeadlessContext {
  $implicit: ToastMessage;
  message: ToastMessage;
  closeFn: ToastCloseFn;
}

interface ToastItemView {
  context: ToastHeadlessContext;
  id: string;
  message: ToastMessage;
  ariaLive: ToastAriaLive;
  role: ToastRole;
  sectionClass: string;
}

@Injectable({
  providedIn: 'root'
})
export class UiToastService {
  private readonly messages = signal<ToastMessage[]>([]);
  readonly activeMessages = computed(() => this.messages());
  private readonly timers = new Map<number, Subscription>();
  private readonly expiresAt = new Map<number, number>();
  private nextId = 0;

  show(options: ToastOptions): ToastMessage {
    return this.add(options);
  }

  add(message: UiToastMessage): ToastMessage {
    return this.createMessage(message);
  }

  addAll(messages: UiToastMessage[]): ToastMessage[] {
    return messages.map(message => this.add(message));
  }

  success(summary: string, detail?: string, life?: number): ToastMessage {
    return this.show({ severity: 'success', summary, detail, life });
  }

  info(summary: string, detail?: string, life?: number): ToastMessage {
    return this.show({ severity: 'info', summary, detail, life });
  }

  warn(summary: string, detail?: string, life?: number): ToastMessage {
    return this.show({ severity: 'warn', summary, detail, life });
  }

  error(summary: string, detail?: string, life?: number): ToastMessage {
    return this.show({ severity: 'error', summary, detail, life });
  }

  clear(key?: string): void {
    const currentMessages = this.messages();
    const removedIds = key ? currentMessages.filter(message => message.key === key).map(message => message.id) : currentMessages.map(message => message.id);
    removedIds.forEach(id => this.clearTimer(id));
    this.messages.update(messages => key ? messages.filter(message => message.key !== key) : []);
  }

  remove(id: number): void {
    this.clearTimer(id);
    this.messages.update(messages => messages.filter(message => message.id !== id));
  }

  pause(id: number): void {
    const subscription = this.timers.get(id);
    if (!subscription) {
      return;
    }

    const remainingLife = Math.max(0, (this.expiresAt.get(id) ?? Date.now()) - Date.now());
    this.clearTimer(id);
    this.messages.update(messages => messages.map(message => message.id === id ? { ...message, remainingLife } : message));
  }

  resume(id: number): void {
    const message = this.messages().find(item => item.id === id);
    if (!message || message.sticky || this.timers.has(id)) {
      return;
    }
    if (message.remainingLife <= 0) {
      this.remove(id);
      return;
    }

    this.scheduleRemoval(id, message.remainingLife);
  }

  private createMessage(options: UiToastMessage): ToastMessage {
    const severity = this.normalizeSeverity(options.severity);
    const life = Math.max(0, Number(options.life ?? 3000) || 0);
    const message = {
      id: this.nextId++,
      severity,
      summary: options.summary || '',
      detail: options.detail || '',
      life,
      sticky: options.sticky || false,
      closable: options.closable !== false,
      icon: options.icon,
      key: options.key,
      styleClass: options.styleClass || '',
      contentStyleClass: options.contentStyleClass || '',
      closeAriaLabel: options.closeAriaLabel || '',
      role: options.role || this.defaultRole(severity),
      ariaLive: options.ariaLive || this.defaultAriaLive(severity),
      remainingLife: life,
      data: options.data
    };

    this.messages.update(messages => [...messages, message]);

    if (!message.sticky && message.life > 0) {
      this.scheduleRemoval(message.id, message.life);
    }

    return message;
  }

  private scheduleRemoval(id: number, life: number): void {
    this.clearTimer(id);
    this.expiresAt.set(id, Date.now() + life);
    this.timers.set(id, uiDelayedValue(id, life).subscribe(messageId => this.remove(messageId)));
  }

  private clearTimer(id: number): void {
    this.timers.get(id)?.unsubscribe();
    this.timers.delete(id);
    this.expiresAt.delete(id);
  }

  private normalizeSeverity(severity: ToastSeverityInput | undefined): ToastSeverity {
    const normalized = severity === 'danger' ? 'error' : severity;
    return this.isToastSeverity(normalized) ? normalized : 'info';
  }

  private isToastSeverity(severity: ToastSeverityInput | undefined): severity is ToastSeverity {
    return severity === 'success' || severity === 'info' || severity === 'warn' || severity === 'error' || severity === 'secondary' || severity === 'contrast';
  }

  private defaultRole(severity: ToastSeverity): ToastRole {
    return severity === 'error' || severity === 'warn' ? 'alert' : 'status';
  }

  private defaultAriaLive(severity: ToastSeverity): ToastAriaLive {
    return severity === 'error' || severity === 'warn' ? 'assertive' : 'polite';
  }
}

@Component({
  selector: 'ui-toast',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './ui-toast.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-toast.component.scss'
})
export class UiToastComponent {
  protected readonly toastService = inject(UiToastService);
  protected readonly headlessTemplate = contentChild<TemplateRef<ToastHeadlessContext>>('headless');
  toastId = input<string>(createUiId('ui-toast'));
  position = input<ToastPosition>('top-right');
  key = input<string>('');
  preventDuplicates = input<boolean>(false);
  preventOpenDuplicates = input<boolean>(false);
  maxVisible = input<number>(5);
  newestOnTop = input<boolean>(false);
  pauseOnHover = input<boolean>(true);
  ariaLabel = input<string>('Notifications');
  styleClass = input<string>('');
  baseZIndex = input<number>(1100);

  readonly containerId = computed(() => this.toastId());
  readonly containerClass = computed(() => ['ui-toast-container', this.position(), this.styleClass()].filter(Boolean).join(' '));
  readonly toastView = computed<ToastItemView[]>(() => this.limitMessages(this.visibleMessages()).map(message => ({
    context: this.createHeadlessContext(message),
    id: `${this.toastId()}-${message.id}`,
    message,
    ariaLive: message.ariaLive,
    role: message.role,
    sectionClass: ['ui-toast-message', `toast-${message.severity}`, message.styleClass].filter(Boolean).join(' ')
  })));
  private readonly visibleMessages = computed<ToastMessage[]>(() => {
    const key = this.key();
    const messages = key ? this.toastService.activeMessages().filter(message => message.key === key) : this.toastService.activeMessages();
    const orderedMessages = this.newestOnTop() ? [...messages].reverse() : messages;
    return this.preventDuplicates() || this.preventOpenDuplicates() ? this.dedupeMessages(orderedMessages) : orderedMessages;
  });

  private createHeadlessContext(message: ToastMessage): ToastHeadlessContext {
    return {
      $implicit: message,
      message,
      closeFn: () => this.close(message)
    };
  }

  private dedupeMessages(messages: ToastMessage[]): ToastMessage[] {
    const seen = new Set<string>();

    return messages.filter(message => {
      const fingerprint = `${message.severity}|${message.summary}|${message.detail}`;
      if (seen.has(fingerprint)) {
        return false;
      }

      seen.add(fingerprint);
      return true;
    });
  }

  private limitMessages(messages: ToastMessage[]): ToastMessage[] {
    const maxVisible = Math.max(1, Math.floor(Number(this.maxVisible()) || 1));
    return messages.slice(0, maxVisible);
  }

  pause(message: ToastMessage): void {
    if (this.pauseOnHover()) {
      this.toastService.pause(message.id);
    }
  }

  resume(message: ToastMessage): void {
    if (this.pauseOnHover()) {
      this.toastService.resume(message.id);
    }
  }

  close(message: ToastMessage): void {
    this.toastService.remove(message.id);
  }
}
