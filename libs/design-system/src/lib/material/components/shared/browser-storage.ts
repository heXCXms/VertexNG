import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';

export type UiBrowserStorageType = 'local' | 'session';

@Injectable({ providedIn: 'root' })
export class UiBrowserStorage {
  private readonly document = inject(DOCUMENT);

  get(type: UiBrowserStorageType): Storage | null {
    const defaultView = this.document.defaultView;

    if (!defaultView) {
      return null;
    }

    return type === 'local' ? defaultView.localStorage : defaultView.sessionStorage;
  }
}
