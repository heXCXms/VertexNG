import { computed, Injectable } from '@angular/core';
import {
  DESIGN_SYSTEM_ICON_PATHS,
  DesignSystemIconName,
  DesignSystemIconPathMap
} from '../assets/icon-registry';

const DESIGN_SYSTEM_ICON_BASE_PATH = 'assets/design-system/icons';
const LUCIDE_ICON_BASE_PATH = 'assets/design-system/lucide';

const ICON_ALIASES: Readonly<Record<string, string>> = {
  'align-left': 'align-left',
  'angle-left': 'chevron-left',
  'angle-right': 'chevron-right',
  'arrow-up': 'arrow-up',
  'arrows-alt': 'maximize',
  'arrows-h': 'move-horizontal',
  'arrows-v': 'move-vertical',
  'ban': 'ban',
  'bars': 'menu',
  'bell': 'bell',
  'bolt': 'zap',
  'box': 'box',
  'briefcase': 'briefcase-business',
  'building': 'building-2',
  'chart-bar': 'chart-no-axes-column',
  'chart-line': 'chart-no-axes-combined',
  'check-circle': 'circle-check',
  'check-square': 'square-check',
  'circle-fill': 'circle',
  'clock': 'clock-3',
  'cloud-upload': 'cloud-upload',
  'cog': 'settings',
  'crop': 'crop',
  'ellipsis-h': 'ellipsis',
  'ellipsis-v': 'ellipsis-vertical',
  'exclamation-triangle': 'triangle-alert',
  'eye': 'eye',
  'filter': 'filter',
  'flag': 'flag',
  'globe': 'globe-2',
  'images': 'images',
  'info-circle': 'info',
  'life-ring': 'life-buoy',
  'list-check': 'list-checks',
  'minus': 'minus',
  'mobile': 'smartphone',
  'palette': 'palette',
  'pencil': 'pencil',
  'plus': 'plus',
  'refresh': 'refresh-cw',
  'replay': 'rotate-ccw',
  'search-plus': 'zoom-in',
  'sidebar': 'panel-left',
  'sitemap': 'network',
  'sliders-h': 'sliders-horizontal',
  'sort-alt': 'arrow-up-down',
  'sort-down': 'arrow-down-narrow-wide',
  'sort-up': 'arrow-up-narrow-wide',
  'spin': 'loader-circle',
  'spinner': 'loader-circle',
  'stop': 'square',
  'sync': 'refresh-cw',
  'thumbtack': 'pin',
  'times': 'x',
  'times-circle': 'circle-x',
  'trash': 'trash-2',
  'undo': 'undo-2',
  'window-maximize': 'maximize-2',
  'window-minimize': 'minimize-2'
};

@Injectable({ providedIn: 'root' })
export class IconRegistry {
  readonly icons = computed<DesignSystemIconPathMap>(() => ({
    ...this.withBasePath(DESIGN_SYSTEM_ICON_PATHS)
  }));

  path(name: DesignSystemIconName | string): string {
    const registered = this.icons()[name];
    if (registered) {
      return registered;
    }

    const semanticName = name;
    return `${LUCIDE_ICON_BASE_PATH}/${ICON_ALIASES[semanticName] ?? semanticName}.svg`;
  }

  has(name: DesignSystemIconName | string): boolean {
    return name in this.icons() || /^[a-z0-9-]+$/.test(name);
  }

  private withBasePath(paths: DesignSystemIconPathMap): DesignSystemIconPathMap {
    return Object.fromEntries(
      Object.entries(paths).map(([name, path]) => [
        name,
        path.startsWith('assets/design-system/icons/')
          ? `${DESIGN_SYSTEM_ICON_BASE_PATH}/${path.split('/').pop()}`
          : path
      ])
    );
  }
}