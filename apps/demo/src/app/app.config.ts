import {ApplicationConfig, ErrorHandler, provideZoneChangeDetection} from '@angular/core';
import {provideRouter} from '@angular/router';

import {routes} from './app.routes';
import {provideAnimationsAsync} from '@angular/platform-browser/animations/async';
import {AlexErrorHandlerService} from './data/error-handler.service';
import {provideTanStackQuery, QueryClient} from '@tanstack/angular-query-experimental';
import {provideDesignSystem} from '@angular-signal-form-design-system/design-system';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({eventCoalescing: true}),
    provideRouter(routes),
    {
      provide: ErrorHandler,
      useClass: AlexErrorHandlerService
    },
    provideAnimationsAsync(),
    provideDesignSystem({
      theme: {
        defaultTheme: 'light'
      },
      i18n: {
        appScope: 'demo',
        defaultLanguage: 'en'
      }
    }),
    provideTanStackQuery(new QueryClient({
      defaultOptions: {
        queries: {
          staleTime: 60_000,
          gcTime: 5 * 60_000,
          retry: 1,
          refetchOnWindowFocus: false
        }
      }
    }))
  ]
};
