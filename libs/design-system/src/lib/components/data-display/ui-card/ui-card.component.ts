import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { BaseComponent } from '../../../base/base-component';
import { DesignSystemI18nService } from '../../../i18n/design-system-i18n.service';
import { UiIconComponent } from '../../../material/components/ui-icon/ui-icon.component';
import { UiCardState } from './ui-card.types';


@Component({
  selector: 'ui-card',
  standalone: true,
  imports: [CommonModule, UiIconComponent],
  templateUrl: './ui-card.component.html',
  styleUrl: './ui-card.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiCardComponent extends BaseComponent {
  protected readonly i18n = inject(DesignSystemI18nService);

  readonly labelKey = input('');
  readonly icon = input('');
  readonly ariaLabelKey = input('');
  readonly eyebrowKey = input('');
  readonly titleKey = input('');
  readonly descriptionKey = input('');

  readonly state = computed<UiCardState>(() => ({
    disabled: this.disabled(),
    loading: this.loading(),
    classes: this.hostClasses()
  }));

}
