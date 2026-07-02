import { ChangeDetectionStrategy, Component, computed, inject, input } from '@angular/core';
import { DesignSystemIconName } from '@angular-signal-form-design-system/design-system/assets/icon-registry';
import { IconRegistry } from '../../../registry/icon-registry.service';

@Component({
  selector: 'ui-icon',
  standalone: true,
  templateUrl: './ui-icon.component.html',
  styleUrl: './ui-icon.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiIconComponent {
  private readonly iconRegistry = inject(IconRegistry);

  readonly name = input.required<DesignSystemIconName>();
  readonly label = input<string>('');
  readonly size = input<number>(20);
  readonly src = computed(() => this.iconRegistry.path(this.name()));
}
