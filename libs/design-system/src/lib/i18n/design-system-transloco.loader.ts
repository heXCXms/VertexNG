import { Injectable } from '@angular/core';
import { TranslocoLoader } from '@jsverse/transloco';
import { Observable, of } from 'rxjs';
import { DESIGN_SYSTEM_TRANSLATIONS } from './design-system-translations';

@Injectable({ providedIn: 'root' })
export class DesignSystemTranslocoLoader implements TranslocoLoader {
  getTranslation(lang: string): Observable<Record<string, unknown>> {
    return of(DESIGN_SYSTEM_TRANSLATIONS[lang] ?? DESIGN_SYSTEM_TRANSLATIONS['en']);
  }
}
