import { computed, inject, Injectable } from '@angular/core';
import { DESIGN_SYSTEM_CONFIG } from '../config/design-system.tokens';
import { DESIGN_SYSTEM_ASSET_OVERRIDES } from './asset-registry.tokens';

@Injectable({ providedIn: 'root' })
export class AssetRegistry {
  private readonly config = inject(DESIGN_SYSTEM_CONFIG);
  private readonly overrides = inject(DESIGN_SYSTEM_ASSET_OVERRIDES);

  readonly assets = computed<Record<string, string>>(() => ({
    ...this.config.assets.assets,
    ...this.overrides
  }));

  path(name: string): string {
    return this.assets()[name] ?? `${this.config.assets.assetBasePath}/${name}`;
  }

  has(name: string): boolean {
    return name in this.assets();
  }
}
