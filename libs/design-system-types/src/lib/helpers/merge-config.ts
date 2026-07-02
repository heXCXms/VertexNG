import {
  DEFAULT_DESIGN_SYSTEM_CONFIG,
  DesignSystemConfig
} from '../models/design-system-config';

export function mergeDesignSystemConfig(config: DesignSystemConfig = {}): Required<DesignSystemConfig> {
  return {
    theme: {
      ...DEFAULT_DESIGN_SYSTEM_CONFIG.theme,
      ...(config.theme ?? {})
    },
    i18n: {
      ...DEFAULT_DESIGN_SYSTEM_CONFIG.i18n,
      ...(config.i18n ?? {})
    },
    assets: {
      ...DEFAULT_DESIGN_SYSTEM_CONFIG.assets,
      ...(config.assets ?? {})
    }
  };
}
