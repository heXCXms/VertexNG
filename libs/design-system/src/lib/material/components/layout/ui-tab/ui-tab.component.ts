import { UiIconComponent } from '../../data-display/ui-icon/ui-icon.component';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  TemplateRef,
  computed,
  input,
  model,
  output,
  viewChild,
  viewChildren
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { createUiId } from '@vertexng/design-system-types';

export type UiTabSize = 'small' | 'medium' | 'large';

export interface UiTabItem {
  label: string;
  value: string | number;
  disabled?: boolean;
  icon?: string;
  badge?: string | number;
  closable?: boolean;
  closeDisabled?: boolean;
}

export interface UiTabTemplateContext {
  $implicit: UiTabItem;
  index: number;
  active: boolean;
}

export interface UiTabCloseEvent {
  tab: UiTabItem;
  index: number;
  nextFocusValue: string | number | null;
  originalEvent: MouseEvent | KeyboardEvent;
}

interface UiTabView {
  active: boolean;
  ariaControls: string | null;
  ariaLabel: string;
  canClose: boolean;
  closeIconClass: string;
  context: UiTabTemplateContext;
  iconClass: string;
  index: number;
  panelId: string;
  tab: UiTabItem;
  tabId: string;
  tabIndex: number;
}

interface UiTabsView {
  ariaLabel: string;
  className: string;
  contentTemplate: TemplateRef<UiTabTemplateContext> | null;
  lazy: boolean;
  showNavigators: boolean;
  tabViews: UiTabView[];
}

@Component({
  selector: 'ui-tabs',
  standalone: true,
  imports: [UiIconComponent, NgTemplateOutlet],
  templateUrl: './ui-tab.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-tab.component.scss'
})
export class UiTabsComponent {
  private readonly tabList = viewChild<ElementRef<HTMLElement>>('tabList');
  private readonly tabButtons = viewChildren<ElementRef<HTMLButtonElement>>('tabButton');
  private readonly idPrefix = createUiId('ui-tabs');

  tabs = input<UiTabItem[]>([]);
  scrollable = input<boolean>(false);
  lazy = input<boolean>(false);
  selectOnFocus = input<boolean>(false);
  showNavigators = input<boolean>(true);
  size = input<UiTabSize>('medium');
  ariaLabel = input<string>('Tabs');
  styleClass = input<string>('');
  closeable = input<boolean>(false);
  closeIcon = input<string>('times');
  contentTemplate = input<TemplateRef<UiTabTemplateContext> | null>(null);

  value = model<string | number>(0);
  valueModel = this.value;

  tabChange = output<UiTabItem>();
  tabClose = output<UiTabCloseEvent>();

  protected readonly activeValue = computed(() => {
    const tabs = this.tabs();
    if (tabs.some(tab => tab.value === this.value() && tab.disabled !== true)) {
      return this.value();
    }

    return tabs.find(tab => tab.disabled !== true)?.value ?? null;
  });
  protected readonly tabViews = computed<UiTabView[]>(() => {
    const activeValue = this.activeValue();
    const closeIconClass = this.closeIcon();
    const lazy = this.lazy();

    return this.tabs().map((tab, index) => {
      const active = activeValue === tab.value;
      const panelId = `${this.idPrefix}-panel-${index}`;

      return {
        active,
        ariaControls: !lazy || active ? panelId : null,
        ariaLabel: this.createTabAriaLabel(tab),
        canClose: this.canCloseTab(tab),
        closeIconClass,
        context: {
          $implicit: tab,
          index,
          active
        },
        iconClass: tab.icon || '',
        index,
        panelId,
        tab,
        tabId: `${this.idPrefix}-tab-${index}`,
        tabIndex: active ? 0 : -1
      };
    });
  });
  protected readonly tabsView = computed<UiTabsView>(() => {
    const scrollable = this.scrollable();

    return {
      ariaLabel: this.ariaLabel(),
      className: [
        'ui-tabs',
        `ui-tabs--${this.size()}`,
        scrollable ? 'ui-tabs--scrollable' : '',
        this.styleClass()
      ].filter(Boolean).join(' '),
      contentTemplate: this.contentTemplate(),
      lazy: this.lazy(),
      showNavigators: scrollable && this.showNavigators() && this.tabs().length > 0,
      tabViews: this.tabViews()
    };
  });

  selectTab(tab: UiTabItem): void {
    if (tab.disabled || this.value() === tab.value) {
      return;
    }

    this.value.set(tab.value);
    this.tabChange.emit(tab);
  }

  onTabFocus(tab: UiTabItem): void {
    if (this.selectOnFocus()) {
      this.selectTab(tab);
    }
  }

  onTabKeydown(event: KeyboardEvent, index: number): void {
    const currentTab = this.tabs()[index];

    if ((event.key === 'Delete' || event.key === 'Backspace') && currentTab && this.canCloseTab(currentTab)) {
      this.closeTab(event, currentTab, index);
      return;
    }

    const keyMap: Record<string, number | 'first' | 'last'> = {
      ArrowRight: 1,
      ArrowDown: 1,
      ArrowLeft: -1,
      ArrowUp: -1,
      Home: 'first',
      End: 'last'
    };
    const direction = keyMap[event.key];

    if (direction == null) {
      return;
    }

    event.preventDefault();
    const nextIndex = this.findEnabledIndex(index, direction);
    const nextTab = this.tabs()[nextIndex];

    if (!nextTab) {
      return;
    }

    this.focusTab(nextIndex);
    this.selectTab(nextTab);
  }

  scrollTabs(direction: -1 | 1): void {
    const element = this.tabList()?.nativeElement;
    if (!element) {
      return;
    }

    const distance = Math.max(160, Math.round(element.clientWidth * 0.7));
    element.scrollBy({ left: direction * distance, behavior: 'smooth' });
  }

  focusTabByValue(value: string | number): void {
    const tabIndex = this.tabs().findIndex(tab => tab.value === value);
    if (tabIndex === -1) {
      return;
    }

    this.focusTab(tabIndex);
  }

  private createTabAriaLabel(tab: UiTabItem): string {
    const badge = tab.badge != null ? String(tab.badge).trim() : '';
    const label = badge ? `${tab.label}, ${badge}` : tab.label;
    return this.canCloseTab(tab) ? `${label}, closable. Press Delete to close.` : label;
  }

  canCloseTab(tab: UiTabItem): boolean {
    return (this.closeable() || tab.closable === true) && tab.closeDisabled !== true && tab.disabled !== true;
  }

  closeTab(event: MouseEvent | KeyboardEvent, tab: UiTabItem, index: number): void {
    event.preventDefault();
    event.stopPropagation();

    if (!this.canCloseTab(tab)) {
      return;
    }

    this.tabClose.emit({
      tab,
      index,
      nextFocusValue: this.nextFocusableTabValue(index, tab),
      originalEvent: event
    });
  }

  private nextFocusableTabValue(index: number, tab: UiTabItem): string | number | null {
    const remainingTabs = this.tabs().filter(item => item.value !== tab.value && item.disabled !== true);
    return remainingTabs[index]?.value ?? remainingTabs[index - 1]?.value ?? remainingTabs[0]?.value ?? null;
  }

  private findEnabledIndex(currentIndex: number, direction: number | 'first' | 'last'): number {
    const tabs = this.tabs();
    if (!tabs.length) {
      return -1;
    }

    if (direction === 'first') {
      return tabs.findIndex(tab => !tab.disabled);
    }

    if (direction === 'last') {
      for (let index = tabs.length - 1; index >= 0; index -= 1) {
        if (!tabs[index].disabled) {
          return index;
        }
      }
      return -1;
    }

    for (let offset = 1; offset <= tabs.length; offset += 1) {
      const index = (currentIndex + direction * offset + tabs.length) % tabs.length;
      if (!tabs[index].disabled) {
        return index;
      }
    }

    return currentIndex;
  }

  private focusTab(index: number): void {
    this.tabButtons()[index]?.nativeElement.focus();
  }
}
