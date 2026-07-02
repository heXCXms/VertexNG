import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { BaseOverlay } from '../../../base/base-overlay';
import { DesignSystemI18nService } from '../../../i18n/design-system-i18n.service';

import { UiDrawerState } from './ui-drawer.types';


@Component({
  selector: 'ui-drawer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ui-drawer.component.html',
  styleUrl: './ui-drawer.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiDrawerComponent extends BaseOverlay {
  protected readonly i18n = inject(DesignSystemI18nService);

  readonly labelKey = input('');
  readonly icon = input('');
  readonly ariaLabelKey = input('');
  readonly titleKey = input('');
  readonly dismissed = output<void>();

  readonly state = computed<UiDrawerState>(() => ({
    disabled: this.disabled(),
    loading: this.loading(),
    classes: this.hostClasses()
  }));

  dismiss(): void {
    this.close();
    this.dismissed.emit();
  }
}
