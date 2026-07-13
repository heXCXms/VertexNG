import { Injectable, signal } from '@angular/core';

export interface UiOverlayStackEntry {
  id: string;
  close: () => void;
}

@Injectable({ providedIn: 'root' })
export class UiOverlayStackService {
  private readonly entries = signal<readonly UiOverlayStackEntry[]>([]);
  readonly stack = this.entries.asReadonly();

  register(entry: UiOverlayStackEntry): () => void {
    this.entries.update(entries => [...entries.filter(item => item.id !== entry.id), entry]);
    return () => this.entries.update(entries => entries.filter(item => item.id !== entry.id));
  }

  isTopmost(id: string): boolean {
    return this.entries().at(-1)?.id === id;
  }

  closeTopmost(): void {
    this.entries().at(-1)?.close();
  }

  closeAll(): void {
    [...this.entries()].reverse().forEach(entry => entry.close());
  }

  zIndex(id: string, base = 1000): number {
    const index = this.entries().findIndex(entry => entry.id === id);
    return base + Math.max(0, index) * 10;
  }
}
