import { InjectionToken } from '@angular/core';

export const DESIGN_SYSTEM_ICON_OVERRIDES = new InjectionToken<Record<string, string>>(
  'DESIGN_SYSTEM_ICON_OVERRIDES',
  {
    factory: () => ({})
  }
);

export const DESIGN_SYSTEM_ASSET_OVERRIDES = new InjectionToken<Record<string, string>>(
  'DESIGN_SYSTEM_ASSET_OVERRIDES',
  {
    factory: () => ({})
  }
);
