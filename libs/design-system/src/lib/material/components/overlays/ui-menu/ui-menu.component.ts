import { UiIconComponent } from '../../data-display/ui-icon/ui-icon.component';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MenuItem } from '@vertexng/design-system-types';
import { createUiId } from '@vertexng/design-system-types';

export type MenuTriggerVariant = 'primary' | 'secondary' | 'success' | 'info' | 'warn' | 'danger' | 'help' | 'contrast' | null | undefined;

interface UiMenuItemView {
  ariaKeyShortcuts: string | null;
  ariaLabel: string | null;
  className: string;
  key: string;
  item: MenuItem;
}

interface UiMenuView {
  ariaLabel: string;
  describedBy: string | null;
  disabled: boolean;
  emptyId: string;
  emptyMessage: string;
  hasVisibleItems: boolean;
  inlineClassName: string;
  inlineMenuId: string;
  itemViews: UiMenuItemView[];
  loading: boolean;
  loadingId: string;
  loadingMessage: string;
  open: boolean;
  popup: boolean;
  styleClass: string;
  triggerAriaLabel: string;
  triggerClassName: string;
  triggerIconClass: string;
  triggerId: string;
  triggerLabel: string;
}

@Component({
  selector: 'ui-menu',
  standalone: true,
  imports: [UiIconComponent, MatButtonModule, MatMenuModule, MatProgressSpinnerModule],
  templateUrl: './ui-menu.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-menu.component.scss'
})
export class UiMenuComponent {
  items = input<MenuItem[]>([]);
  popup = input<boolean>(false);
  appendTo = input<string>('body');
  styleClass = input<string>('');
  ariaLabel = input<string>('Menu');
  disabled = input<boolean>(false);
  loading = input<boolean>(false);
  emptyMessage = input<string>('No actions available');
  loadingMessage = input<string>('Loading actions');

  // Trigger button options (for popup mode)
  triggerLabel = input<string>('');
  triggerIcon = input<string>('ellipsis-v');
  triggerVariant = input<MenuTriggerVariant>('secondary');
  triggerOutlined = input<boolean>(false);
  triggerRounded = input<boolean>(true);
  triggerText = input<boolean>(true);
  triggerAriaLabel = input<string>('');

  show = output<void>();
  hide = output<void>();
  itemSelected = output<MenuItem>();
  open = signal(false);

  private readonly idPrefix = createUiId('ui-menu');

  readonly triggerId = `${this.idPrefix}-trigger`;
  readonly inlineMenuId = `${this.idPrefix}-inline`;
  readonly loadingId = `${this.idPrefix}-loading`;
  readonly emptyId = `${this.idPrefix}-empty`;

  readonly triggerClasses = computed(() => [
    `ui-menu-trigger--${this.triggerVariant() || 'secondary'}`,
    this.triggerOutlined() ? 'ui-menu-trigger--outlined' : '',
    this.triggerRounded() ? 'ui-menu-trigger--rounded' : '',
    this.triggerText() ? 'ui-menu-trigger--text' : ''
  ].filter(Boolean).join(' '));

  readonly visibleItems = computed(() => this.normalizeItems(this.items().filter(item => item.visible !== false)));
  readonly itemViews = computed<UiMenuItemView[]>(() => this.visibleItems().map((item, index) => ({
    ariaKeyShortcuts: this.createItemKeyShortcuts(item),
    ariaLabel: this.createItemAriaLabel(item),
    className: this.createItemClass(item),
    item,
    key: `${item.label ?? 'separator'}-${index}`
  })));
  readonly hasVisibleItems = computed(() => this.visibleItems().some(item => !item.separator));
  readonly menuStateDescriptionId = computed(() => {
    if (this.loading()) {
      return this.loadingId;
    }

    if (!this.hasVisibleItems()) {
      return this.emptyId;
    }

    return null;
  });

  readonly resolvedTriggerAriaLabel = computed(() => (
    this.triggerAriaLabel() || this.triggerLabel() || this.ariaLabel() || 'Open menu'
  ));
  readonly menuView = computed<UiMenuView>(() => {
    const triggerIcon = this.triggerIcon();
    const styleClass = this.styleClass();

    return {
      ariaLabel: this.ariaLabel(),
      describedBy: this.menuStateDescriptionId(),
      disabled: this.disabled(),
      emptyId: this.emptyId,
      emptyMessage: this.emptyMessage(),
      hasVisibleItems: this.hasVisibleItems(),
      inlineClassName: ['ui-menu-inline', styleClass].filter(Boolean).join(' '),
      inlineMenuId: this.inlineMenuId,
      itemViews: this.itemViews(),
      loading: this.loading(),
      loadingId: this.loadingId,
      loadingMessage: this.loadingMessage(),
      open: this.open(),
      popup: this.popup(),
      styleClass,
      triggerAriaLabel: this.resolvedTriggerAriaLabel(),
      triggerClassName: ['ui-menu-trigger', this.triggerClasses()].filter(Boolean).join(' '),
      triggerIconClass: triggerIcon,
      triggerId: this.triggerId,
      triggerLabel: this.triggerLabel()
    };
  });

  onShowEvent(): void {
    this.open.set(true);
    this.show.emit();
  }

  onHideEvent(): void {
    this.open.set(false);
    this.hide.emit();
  }

  onItemClick(item: MenuItem): void {
    if (this.loading() || item.disabled) {
      return;
    }

    this.itemSelected.emit(item);
    item.command?.();
  }

  private createItemAriaLabel(item: MenuItem): string | null {
    const label = item.label?.trim();
    const badge = item.badge?.trim();
    const shortcut = item.shortcut?.trim();

    if (!label) {
      return null;
    }

    return [label, badge, shortcut].filter(Boolean).join(', ');
  }

  private createItemKeyShortcuts(item: MenuItem): string | null {
    return item.shortcut?.trim() || null;
  }

  private createItemClass(item: MenuItem): string {
    return [
      'ui-menu-item',
      item.description ? 'has-description' : '',
      item.severity ? `item-${item.severity}` : ''
    ].filter(Boolean).join(' ');
  }

  private normalizeItems(items: MenuItem[]): MenuItem[] {
    const normalizedItems = items.reduce<MenuItem[]>((result, item) => {
      if (item.separator && (result.length === 0 || result[result.length - 1]?.separator)) {
        return result;
      }

      result.push(item);
      return result;
    }, []);

    while (normalizedItems[normalizedItems.length - 1]?.separator) {
      normalizedItems.pop();
    }

    return normalizedItems;
  }
}
