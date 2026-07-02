import { DOCUMENT } from '@angular/common';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { DesignSystemThemeName } from '@angular-signal-form-design-system/design-system-types';

@Injectable({ providedIn: 'root' })
export class DesignSystemThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly themeName = signal<DesignSystemThemeName>('light');

  readonly theme = this.themeName.asReadonly();
  readonly isDark = computed(() => this.themeName() === 'dark');

  constructor() {
    effect(() => this.applyTheme(this.themeName()));
  }

  setTheme(theme: DesignSystemThemeName): void {
    this.themeName.set(theme);
  }

  toggleTheme(): void {
    this.themeName.update(theme => theme === 'dark' ? 'light' : 'dark');
  }

  private applyTheme(theme: DesignSystemThemeName): void {
    const root = this.document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.classList.toggle('theme-custom', theme === 'custom');
    root.dataset['dsTheme'] = theme;
  }
}
