import { Injectable, inject } from '@angular/core';
import { DesignSystemThemeService } from '../themes/design-system-theme.service';

@Injectable({ providedIn: 'root' })
export class DesignSystemService {
  readonly theme = inject(DesignSystemThemeService);
}
