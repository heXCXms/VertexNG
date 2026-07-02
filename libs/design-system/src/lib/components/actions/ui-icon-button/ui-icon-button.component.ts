import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { BaseComponent } from '../../../base/base-component';
import { DesignSystemI18nService } from '../../../i18n/design-system-i18n.service';
import { UiIconComponent } from '../../../material/components/ui-icon/ui-icon.component';
import { UiIconButtonState } from './ui-icon-button.types';


@Component({
  selector: 'ui-icon-button',
  standalone: true,
  imports: [CommonModule, UiIconComponent],
  templateUrl: './ui-icon-button.component.html',
  styleUrl: './ui-icon-button.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiIconButtonComponent extends BaseComponent {
  protected readonly i18n = inject(DesignSystemI18nService);

  readonly labelKey = input('');
  readonly icon = input('');
  readonly ariaLabelKey = input('');
  readonly pressed = output<MouseEvent>();

  readonly state = computed<UiIconButtonState>(() => ({
    disabled: this.disabled(),
    loading: this.loading(),
    classes: this.hostClasses()
  }));

  onPress(event: MouseEvent): void {
    if (!this.disabled()) {
      this.pressed.emit(event);
    }
  }
}
