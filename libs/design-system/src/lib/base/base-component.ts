import { Directive, computed, input } from '@angular/core';
import {
  DesignSystemComponentColor,
  DesignSystemComponentSize,
  DesignSystemComponentVariant,
  DesignSystemRounded
} from '@angular-signal-form-design-system/design-system-types';

@Directive()
export abstract class BaseComponent {
  readonly id = input<string>('');
  readonly size = input<DesignSystemComponentSize>('md');
  readonly variant = input<DesignSystemComponentVariant>('solid');
  readonly color = input<DesignSystemComponentColor>('primary');
  readonly disabled = input(false);
  readonly loading = input(false);
  readonly rounded = input<DesignSystemRounded>('md');
  readonly styleClass = input('');

  readonly hostClasses = computed(() => [
    `ui-size-${this.size()}`,
    `ui-variant-${this.variant()}`,
    `ui-color-${this.color()}`,
    `ui-rounded-${this.rounded()}`,
    this.disabled() ? 'is-disabled' : '',
    this.loading() ? 'is-loading' : '',
    this.styleClass()
  ].filter(Boolean).join(' '));
}
