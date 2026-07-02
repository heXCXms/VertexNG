import { computed, inject, Injectable } from '@angular/core';
import { DESIGN_SYSTEM_CONFIG } from '../config/design-system.tokens';
import {
  DESIGN_SYSTEM_ICON_PATHS,
  DesignSystemIconName,
  DesignSystemIconPathMap
} from '../assets/icon-registry';
import { DESIGN_SYSTEM_ICON_OVERRIDES } from './asset-registry.tokens';

@Injectable({ providedIn: 'root' })
export class IconRegistry {
  private readonly config = inject(DESIGN_SYSTEM_CONFIG);
  private readonly overrides = inject(DESIGN_SYSTEM_ICON_OVERRIDES);

  readonly icons = computed<DesignSystemIconPathMap>(() => ({
    ...this.withBasePath(DESIGN_SYSTEM_ICON_PATHS),
    ...this.config.assets.icons,
    ...this.overrides
  }));

  path(name: DesignSystemIconName | string): string {
    return this.icons()[name] ?? name;
  }

  has(name: DesignSystemIconName | string): boolean {
    return name in this.icons();
  }

  private withBasePath(paths: DesignSystemIconPathMap): DesignSystemIconPathMap {
    const basePath = this.config.assets.iconBasePath.replace(/\/$/, '');

    return Object.fromEntries(
      Object.entries(paths).map(([name, path]) => [
        name,
        path.startsWith('assets/design-system/icons/')
          ? `${basePath}/${path.split('/').pop()}`
          : path
      ])
    );
  }
}
