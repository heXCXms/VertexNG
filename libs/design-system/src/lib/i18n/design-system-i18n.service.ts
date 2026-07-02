import { inject, Injectable } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';
import { DESIGN_SYSTEM_CONFIG } from '../config/design-system.tokens';
import { DESIGN_SYSTEM_SCOPE, DESIGN_SYSTEM_TRANSLATIONS } from './design-system-translations';

@Injectable({ providedIn: 'root' })
export class DesignSystemI18nService {
  private readonly config = inject(DESIGN_SYSTEM_CONFIG);
  private readonly transloco = inject(TranslocoService);

  constructor() {
    const lang = this.config.i18n.defaultLanguage;
    const translations = DESIGN_SYSTEM_TRANSLATIONS[lang] ?? DESIGN_SYSTEM_TRANSLATIONS['en'];

    this.transloco.setTranslation(translations, lang, { merge: true });
    this.transloco.setActiveLang(lang);
  }

  t(key: string, params?: Record<string, unknown>): string {
    const appScope = this.config.i18n.appScope;

    if (appScope) {
      const appKey = `${appScope}.${key}`;
      const appValue = this.transloco.translate<string>(appKey, params);

      if (appValue !== appKey) {
        return appValue;
      }
    }

    const designSystemKey = `${DESIGN_SYSTEM_SCOPE}.${key}`;
    const designSystemValue = this.transloco.translate<string>(designSystemKey, params);

    return designSystemValue === designSystemKey ? key : designSystemValue;
  }
}
