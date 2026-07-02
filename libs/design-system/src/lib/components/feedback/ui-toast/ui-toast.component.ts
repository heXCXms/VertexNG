import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { BaseComponent } from '../../../base/base-component';
import { DesignSystemI18nService } from '../../../i18n/design-system-i18n.service';

import { UiToastState } from './ui-toast.types';


@Component({
  selector: 'ui-toast',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ui-toast.component.html',
  styleUrl: './ui-toast.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiToastComponent extends BaseComponent {
  protected readonly i18n = inject(DesignSystemI18nService);

  readonly labelKey = input('');
  readonly icon = input('');
  readonly ariaLabelKey = input('');
  readonly messageKey = input('');
  readonly dismissed = output<void>();

  readonly state = computed<UiToastState>(() => ({
    disabled: this.disabled(),
    loading: this.loading(),
    classes: this.hostClasses()
  }));

  dismiss(): void {
    this.dismissed.emit();
  }
}
