import { DOCUMENT } from '@angular/common';
import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { DesignSystemThemeName } from '@angular-signal-form-design-system/design-system-types';
import { DESIGN_SYSTEM_CONFIG } from '../config/design-system.tokens';

@Injectable({ providedIn: 'root' })
export class DesignSystemThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly config = inject(DESIGN_SYSTEM_CONFIG);
  private readonly themeName = signal<DesignSystemThemeName>(this.config.theme.defaultTheme);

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
    root.classList.toggle(this.config.theme.customClass, theme === 'custom');
    root.dataset['dsTheme'] = theme;
  }
}
