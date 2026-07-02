import { InjectionToken } from '@angular/core';
import {
  DEFAULT_DESIGN_SYSTEM_CONFIG,
  DesignSystemConfig
} from '@angular-signal-form-design-system/design-system-types';

export const DESIGN_SYSTEM_CONFIG = new InjectionToken<Required<DesignSystemConfig>>(
  'DESIGN_SYSTEM_CONFIG',
  {
    providedIn: 'root',
    factory: () => DEFAULT_DESIGN_SYSTEM_CONFIG
  }
);
