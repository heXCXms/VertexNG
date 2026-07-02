import { Directive, output, signal } from '@angular/core';
import { BaseComponent } from './base-component';

@Directive()
export abstract class BaseOverlay extends BaseComponent {
  readonly opened = output<void>();
  readonly closed = output<void>();
  readonly openState = signal(false);

  open(): void {
    this.openState.set(true);
    this.opened.emit();
  }

  close(): void {
    this.openState.set(false);
    this.closed.emit();
  }

  toggle(): void {
    this.openState() ? this.close() : this.open();
  }
}
