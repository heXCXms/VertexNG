import { computed, Injectable } from '@angular/core';
import {
  DESIGN_SYSTEM_ICON_PATHS,
  DesignSystemIconName,
  DesignSystemIconPathMap
} from '../assets/icon-registry';

const DEFAULT_ICON_BASE_PATH = 'assets/design-system/icons';

@Injectable({ providedIn: 'root' })
export class IconRegistry {
  readonly icons = computed<DesignSystemIconPathMap>(() => ({
    ...this.withBasePath(DESIGN_SYSTEM_ICON_PATHS)
  }));

  path(name: DesignSystemIconName | string): string {
    return this.icons()[name] ?? name;
  }

  has(name: DesignSystemIconName | string): boolean {
    return name in this.icons();
  }

  private withBasePath(paths: DesignSystemIconPathMap): DesignSystemIconPathMap {
    return Object.fromEntries(
      Object.entries(paths).map(([name, path]) => [
        name,
        path.startsWith('assets/design-system/icons/')
          ? `${DEFAULT_ICON_BASE_PATH}/${path.split('/').pop()}`
          : path
      ])
    );
  }
}
