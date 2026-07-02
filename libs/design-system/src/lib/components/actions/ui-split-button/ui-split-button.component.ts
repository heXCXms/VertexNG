import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, output } from '@angular/core';
import { BaseComponent } from '../../../base/base-component';
import { DesignSystemI18nService } from '../../../i18n/design-system-i18n.service';
import { UiIconComponent } from '../../../material/components/ui-icon/ui-icon.component';
import { UiSplitButtonState } from './ui-split-button.types';


@Component({
  selector: 'ui-split-button',
  standalone: true,
  imports: [CommonModule, UiIconComponent],
  templateUrl: './ui-split-button.component.html',
  styleUrl: './ui-split-button.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiSplitButtonComponent extends BaseComponent {
  protected readonly i18n = inject(DesignSystemI18nService);

  readonly labelKey = input('');
  readonly icon = input('');
  readonly ariaLabelKey = input('');
  readonly action = output<MouseEvent>();
  readonly menuOpened = output<void>();

  readonly state = computed<UiSplitButtonState>(() => ({
    disabled: this.disabled(),
    loading: this.loading(),
    classes: this.hostClasses()
  }));

  onAction(event: MouseEvent): void {
    if (!this.disabled()) {
      this.action.emit(event);
    }
  }

  onMenuOpen(): void {
    if (!this.disabled()) {
      this.menuOpened.emit();
    }
  }
}
