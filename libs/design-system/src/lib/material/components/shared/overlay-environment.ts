import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class UiOverlayEnvironment {
  private readonly document = inject(DOCUMENT);
  private bodyScrollLockCount = 0;
  private bodyOverflowBeforeLock = '';

  captureActiveElement(): HTMLElement | null {
    const activeElement = this.document.activeElement;

    return activeElement instanceof HTMLElement ? activeElement : null;
  }

  restoreFocus(target: HTMLElement | null): void {
    if (target && this.document.contains(target)) {
      target.focus({ preventScroll: true });
    }
  }

  observeBodyResize(callback: ResizeObserverCallback): (() => void) | null {
    const ResizeObserverCtor = this.document.defaultView?.ResizeObserver;
    if (!ResizeObserverCtor) {
      return null;
    }

    const observer = new ResizeObserverCtor(callback);
    observer.observe(this.document.body);

    return () => observer.disconnect();
  }

  lockBodyScroll(): () => void {
    if (this.bodyScrollLockCount === 0) {
      this.bodyOverflowBeforeLock = this.document.body.style.overflow;
      this.document.body.style.overflow = 'hidden';
    }

    this.bodyScrollLockCount += 1;
    let released = false;

    return () => {
      if (released) {
        return;
      }

      released = true;
      this.bodyScrollLockCount = Math.max(0, this.bodyScrollLockCount - 1);

      if (this.bodyScrollLockCount === 0) {
        this.document.body.style.overflow = this.bodyOverflowBeforeLock;
        this.bodyOverflowBeforeLock = '';
      }
    };
  }
}
