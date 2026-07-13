import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';

export interface UiPointerDragHandlers {
  move: (event: PointerEvent) => void;
  up: (event: PointerEvent) => void;
}

@Injectable({ providedIn: 'root' })
export class UiPointerDragListeners {
  private readonly document = inject(DOCUMENT);

  bind(handlers: UiPointerDragHandlers): () => void {
    this.document.addEventListener('pointermove', handlers.move);
    this.document.addEventListener('pointerup', handlers.up);

    let released = false;
    return () => {
      if (released) {
        return;
      }

      released = true;
      this.document.removeEventListener('pointermove', handlers.move);
      this.document.removeEventListener('pointerup', handlers.up);
    };
  }
}
