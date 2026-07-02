import { computed, Injectable } from '@angular/core';

const DEFAULT_ASSET_BASE_PATH = 'assets/design-system';

@Injectable({ providedIn: 'root' })
export class AssetRegistry {
  readonly assets = computed<Record<string, string>>(() => ({}));

  path(name: string): string {
    return this.assets()[name] ?? `${DEFAULT_ASSET_BASE_PATH}/${name}`;
  }

  has(name: string): boolean {
    return name in this.assets();
  }
}
