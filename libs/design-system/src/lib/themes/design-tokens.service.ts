import { Injectable, signal } from '@angular/core';
import { DesignTokenMap } from '@angular-signal-form-design-system/design-system-types';

export const DEFAULT_DESIGN_TOKENS: DesignTokenMap = {
  color: {
    primary: 'var(--ds-primary, #2563eb)',
    text: 'var(--ds-text, #0f172a)',
    muted: 'var(--ds-text-muted, #64748b)',
    surface: 'var(--ds-surface-card, #ffffff)'
  },
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '0.75rem',
    lg: '1rem',
    xl: '1.5rem'
  },
  radius: {
    sm: '0.375rem',
    md: '0.625rem',
    lg: '0.75rem',
    full: '999px'
  },
  shadow: {
    sm: '0 1px 2px rgba(15, 23, 42, 0.08)',
    md: '0 8px 24px rgba(15, 23, 42, 0.10)'
  },
  typography: {
    body: '14px/1.5 Inter, system-ui, sans-serif',
    label: '12px/1.4 Inter, system-ui, sans-serif'
  }
};

@Injectable({ providedIn: 'root' })
export class DesignTokensService {
  private readonly tokensState = signal<DesignTokenMap>(DEFAULT_DESIGN_TOKENS);
  readonly tokens = this.tokensState.asReadonly();

  setTokens(tokens: Partial<DesignTokenMap>): void {
    this.tokensState.update(current => ({
      color: { ...current.color, ...(tokens.color ?? {}) },
      spacing: { ...current.spacing, ...(tokens.spacing ?? {}) },
      radius: { ...current.radius, ...(tokens.radius ?? {}) },
      shadow: { ...current.shadow, ...(tokens.shadow ?? {}) },
      typography: { ...current.typography, ...(tokens.typography ?? {}) }
    }));
  }
}
