import { Injectable, inject } from '@angular/core';
import { DESIGN_SYSTEM_CONFIG } from '../config/design-system.tokens';
import { DesignSystemThemeService } from '../themes/design-system-theme.service';

@Injectable({ providedIn: 'root' })
export class DesignSystemService {
  readonly config = inject(DESIGN_SYSTEM_CONFIG);
  readonly theme = inject(DesignSystemThemeService);
}
