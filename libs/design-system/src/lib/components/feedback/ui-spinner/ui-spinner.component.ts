import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { BaseComponent } from '../../../base/base-component';
import { DesignSystemI18nService } from '../../../i18n/design-system-i18n.service';

import { UiSpinnerState } from './ui-spinner.types';


@Component({
  selector: 'ui-spinner',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ui-spinner.component.html',
  styleUrl: './ui-spinner.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiSpinnerComponent extends BaseComponent {
  protected readonly i18n = inject(DesignSystemI18nService);

  readonly labelKey = input('');
  readonly icon = input('');
  readonly ariaLabelKey = input('');

  readonly state = computed<UiSpinnerState>(() => ({
    disabled: this.disabled(),
    loading: this.loading(),
    classes: this.hostClasses()
  }));

}
