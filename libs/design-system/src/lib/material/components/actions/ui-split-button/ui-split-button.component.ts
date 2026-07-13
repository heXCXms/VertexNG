import { NgStyle } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule, MatMenuTrigger } from '@angular/material/menu';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MenuItem } from '@vertexng/design-system-types';
import { createUiId } from '@vertexng/design-system-types';
import { UiIconComponent } from '../../data-display/ui-icon/ui-icon.component';

export type SplitButtonVariant = 'success' | 'info' | 'warn' | 'danger' | 'help' | 'primary' | 'secondary' | 'contrast' | null | undefined;
export type SplitButtonSize = 'small' | 'medium' | 'large' | undefined;
export type SplitButtonType = 'button' | 'submit' | 'reset';
export type SplitButtonStyle = Record<string, string | number | null | undefined>;

interface SplitMenuItemView {
  item: MenuItem;
  trackId: string;
  ariaLabel: string | null;
  ariaKeyShortcuts: string | null;
  badge: string;
  description: string;
  disabled: boolean;
  icon: string;
  itemClass: string;
  label: string;
  separator: boolean;
  shortcut: string;
}

interface SplitButtonView {
  classes: string;
  dropdownDisabled: boolean;
  dropdownLabel: string;
  id: string;
  mainAriaBusy: 'true' | null;
  mainAriaLabel: string | null;
  mainDisabled: boolean;
  mainId: string;
  mainLabel: string;
  mainType: SplitButtonType;
  menuAriaLabel: string;
  menuPanelClass: string;
  items: SplitMenuItemView[];
  loading: boolean;
  loadingIcon: string;
  mainIcon: string;
  showMainIcon: boolean;
  style: SplitButtonStyle;
  tabIndex: number | null;
  tooltip: string;
  tooltipDisabled: boolean;
  tooltipPosition: 'above' | 'below' | 'left' | 'right';
  triggerId: string;
}

@Component({
  selector: 'ui-split-button',
  standalone: true,
  imports: [NgStyle, MatButtonModule, MatMenuModule, MatProgressSpinnerModule, MatTooltipModule, UiIconComponent],
  templateUrl: './ui-split-button.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-split-button.component.scss',
  host: {
    '[class.ui-split-button-host--full-width]': 'fullWidth()'
  }
})
export class UiSplitButtonComponent {
  splitButtonId = input<string>(createUiId('ui-split-button'));
  type = input<SplitButtonType>('button');
  label = input<string>('');
  icon = input<string>('');
  items = input<MenuItem[]>([]);
  variant = input<SplitButtonVariant>('primary');
  severity = input<SplitButtonVariant>(undefined);
  size = input<SplitButtonSize>(undefined);
  outlined = input<boolean>(false);
  text = input<boolean>(false);
  rounded = input<boolean>(false);
  raised = input<boolean>(false);
  disabled = input<boolean>(false);
  loading = input<boolean>(false);
  loadingIcon = input<string>('loader-circle');
  loadingLabel = input<string>('');
  fullWidth = input<boolean>(false);
  menuStyleClass = input<string>('');
  styleClass = input<string>('');
  style = input<SplitButtonStyle>({});
  tooltip = input<string>('');
  tooltipPosition = input<'top' | 'bottom' | 'left' | 'right'>('top');
  ariaLabel = input<string>('');
  dropdownAriaLabel = input<string>('');
  menuAriaLabel = input<string>('');
  tabIndex = input<number | null>(null);

  onClick = output<Event>();
  onDropdownClick = output<Event>();
  itemSelected = output<MenuItem>();
  menuShow = output<void>();
  menuHide = output<void>();

  protected readonly effectiveVariant = computed(() => this.severity() || this.variant() || 'primary');
  protected readonly displayLabel = computed(() => this.loading() && this.loadingLabel() ? this.loadingLabel() : this.label());
  protected readonly mainButtonId = computed(() => `${this.splitButtonId()}-main`);
  protected readonly triggerButtonId = computed(() => `${this.splitButtonId()}-trigger`);
  splitButtonClass = computed(() => [
    this.styleClass(),
    `variant-${this.effectiveVariant()}`,
    this.size() ? `size-${this.size()}` : '',
    this.outlined() ? 'is-outlined' : '',
    this.text() ? 'is-text' : '',
    this.rounded() ? 'is-rounded' : '',
    this.raised() ? 'is-raised' : '',
    this.fullWidth() ? 'is-full-width' : '',
    this.loading() ? 'is-loading' : ''
  ].filter(Boolean).join(' '));

  menuPanelClass = computed(() => this.menuStyleClass());
  visibleItems = computed<SplitMenuItemView[]>(() =>
    this.normalizeItems(this.items().filter(item => item.visible !== false && (item.separator || !!item.label?.trim())))
      .map((item, index) => ({
        item,
        trackId: `${item.label ?? 'separator'}-${index}`,
        ariaLabel: this.createItemAriaLabel(item),
        ariaKeyShortcuts: this.createItemKeyShortcuts(item),
        badge: item.badge ?? '',
        description: item.description ?? '',
        disabled: !!item.disabled,
        icon: item.icon ?? '',
        itemClass: [
          item.description ? 'has-description' : '',
          item.severity ? `item-${item.severity}` : ''
        ].filter(Boolean).join(' '),
        label: item.label ?? '',
        separator: !!item.separator,
        shortcut: item.shortcut ?? ''
      }))
  );
  hasMenuItems = computed(() => this.visibleItems().some(view => !view.item.separator));
  mainDisabled = computed(() => this.disabled() || this.loading());
  dropdownDisabled = computed(() => this.disabled() || this.loading() || !this.hasMenuItems());
  mainAriaLabel = computed(() => this.ariaLabel().trim() || null);
  dropdownLabel = computed(() => this.dropdownAriaLabel() || `Open ${this.label() || 'related'} actions`);
  resolvedMenuAriaLabel = computed(() => this.menuAriaLabel() || `${this.label() || 'Related'} actions`);
  tooltipDisabled = computed(() => !this.tooltip());
  readonly splitButtonView = computed<SplitButtonView>(() => {
    const loading = this.loading();
    const icon = this.icon();

    return {
      classes: `ui-split-button ${this.splitButtonClass()}`,
      dropdownDisabled: this.dropdownDisabled(),
      dropdownLabel: this.dropdownLabel(),
      id: this.splitButtonId(),
      mainAriaBusy: loading ? 'true' : null,
      mainAriaLabel: this.mainAriaLabel(),
      mainDisabled: this.mainDisabled(),
      mainIcon: icon,
      mainId: this.mainButtonId(),
      mainLabel: this.displayLabel(),
      mainType: this.type(),
      menuAriaLabel: this.resolvedMenuAriaLabel(),
      menuPanelClass: `ui-split-menu-panel ${this.menuPanelClass()}`,
      items: this.visibleItems(),
      loading,
      loadingIcon: this.loadingIcon(),
      showMainIcon: !loading && !!icon,
      style: this.style(),
      tabIndex: this.tabIndex(),
      tooltip: this.tooltip(),
      tooltipDisabled: this.tooltipDisabled(),
      tooltipPosition: this.materialTooltipPosition(),
      triggerId: this.triggerButtonId()
    };
  });

  materialTooltipPosition = computed(() => {
    const position = this.tooltipPosition();
    if (position === 'top') return 'above';
    if (position === 'bottom') return 'below';
    return position;
  });

  handleMainClick(event: Event): void {
    if (this.mainDisabled()) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    this.onClick.emit(event);
  }

  handleDropdownClick(event: Event): void {
    if (this.dropdownDisabled()) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    this.onDropdownClick.emit(event);
  }

  handleMenuOpened(): void {
    this.menuShow.emit();
  }

  handleMenuClosed(): void {
    this.menuHide.emit();
  }

  handleItemClick(item: MenuItem): void {
    if (item.disabled) {
      return;
    }

    this.itemSelected.emit(item);
    item.command?.();
  }

  handleMenuItemEscape(event: Event, trigger: MatMenuTrigger): void {
    event.preventDefault();
    event.stopPropagation();
    trigger.closeMenu();
    trigger.focus('keyboard');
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
    const shortcut = item.shortcut?.trim();

    if (!shortcut) {
      return null;
    }

    return shortcut
      .split('+')
      .map(part => this.normalizeAriaKeyShortcutToken(part.trim()))
      .join('+');
  }

  private normalizeAriaKeyShortcutToken(token: string): string {
    const normalizedToken = token.toLowerCase();

    if (normalizedToken === 'ctrl') {
      return 'Control';
    }

    if (normalizedToken === 'cmd' || normalizedToken === 'command') {
      return 'Meta';
    }

    if (normalizedToken === 'esc') {
      return 'Escape';
    }

    return token;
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
