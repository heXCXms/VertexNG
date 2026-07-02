import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { BaseOverlay } from '../../../base/base-overlay';
import { DesignSystemI18nService } from '../../../i18n/design-system-i18n.service';

import { UiDialogState } from './ui-dialog.types';


@Component({
  selector: 'ui-dialog',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ui-dialog.component.html',
  styleUrl: './ui-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiDialogComponent extends BaseOverlay {
  protected readonly i18n = inject(DesignSystemI18nService);

  readonly labelKey = input('');
  readonly icon = input('');
  readonly ariaLabelKey = input('');
  readonly titleKey = input('');
  readonly dismissed = output<void>();

  readonly state = computed<UiDialogState>(() => ({
    disabled: this.disabled(),
    loading: this.loading(),
    classes: this.hostClasses()
  }));

  dismiss(): void {
    this.close();
    this.dismissed.emit();
  }
}
