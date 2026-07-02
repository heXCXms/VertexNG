import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { provideSignalFormsConfig } from '@angular/forms/signals';
import { provideTransloco, translocoConfig } from '@jsverse/transloco';
import {
  DesignSystemConfig,
  mergeDesignSystemConfig
} from '@angular-signal-form-design-system/design-system-types';
import { DesignSystemTranslocoLoader } from '../i18n/design-system-transloco.loader';
import {
  DESIGN_SYSTEM_ASSET_OVERRIDES,
  DESIGN_SYSTEM_ICON_OVERRIDES
} from '../registry/asset-registry.tokens';
import { DESIGN_SYSTEM_CONFIG } from './design-system.tokens';

export function provideDesignSystem(config: DesignSystemConfig = {}): EnvironmentProviders {
  const mergedConfig = mergeDesignSystemConfig(config);

  return makeEnvironmentProviders([
    {
      provide: DESIGN_SYSTEM_CONFIG,
      useValue: mergedConfig
    },
    {
      provide: DESIGN_SYSTEM_ICON_OVERRIDES,
      useValue: mergedConfig.assets.icons
    },
    {
      provide: DESIGN_SYSTEM_ASSET_OVERRIDES,
      useValue: mergedConfig.assets.assets
    },
    provideSignalFormsConfig({}),
    provideTransloco({
      config: translocoConfig({
        availableLangs: [mergedConfig.i18n.defaultLanguage],
        defaultLang: mergedConfig.i18n.defaultLanguage,
        fallbackLang: mergedConfig.i18n.defaultLanguage,
        reRenderOnLangChange: true,
        prodMode: false,
        missingHandler: {
          logMissingKey: false,
          useFallbackTranslation: true
        }
      }),
      loader: DesignSystemTranslocoLoader
    })
  ]);
}
