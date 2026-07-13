import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';

const DEFAULT_FONT_SIZE = 16;

@Injectable({ providedIn: 'root' })
export class UiDomMetrics {
  private readonly document = inject(DOCUMENT);

  rootFontSize(): number {
    return this.elementFontSize(this.document.documentElement, DEFAULT_FONT_SIZE);
  }

  elementFontSize(element: Element | null | undefined, fallback = this.rootFontSize()): number {
    const defaultView = this.document.defaultView;
    const fontSize = element && defaultView
      ? Number.parseFloat(defaultView.getComputedStyle(element).fontSize)
      : fallback;

    return Number.isFinite(fontSize) ? fontSize : fallback;
  }
}
