import { DesignSystemThemeName } from '../enums/design-system-theme';

export interface DesignSystemI18nConfig {
  appScope?: string;
  defaultLanguage?: string;
}

export interface DesignSystemThemeConfig {
  defaultTheme?: DesignSystemThemeName;
  customClass?: string;
  persistTheme?: boolean;
}

export interface DesignSystemAssetConfig {
  iconBasePath?: string;
  assetBasePath?: string;
  icons?: Record<string, string>;
  assets?: Record<string, string>;
}

export interface DesignSystemConfig {
  theme?: DesignSystemThemeConfig;
  i18n?: DesignSystemI18nConfig;
  assets?: DesignSystemAssetConfig;
}

export const DEFAULT_DESIGN_SYSTEM_CONFIG: Required<DesignSystemConfig> = {
  theme: {
    defaultTheme: 'light',
    customClass: 'ds-theme-custom',
    persistTheme: true
  },
  i18n: {
    appScope: '',
    defaultLanguage: 'en'
  },
  assets: {
    iconBasePath: 'assets/design-system/icons',
    assetBasePath: 'assets/design-system',
    icons: {},
    assets: {}
  }
};
