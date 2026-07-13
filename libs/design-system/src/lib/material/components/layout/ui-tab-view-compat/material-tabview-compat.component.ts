import { NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  TemplateRef,
  computed,
  contentChildren,
  effect,
  input,
  model,
  output,
  signal,
  viewChild,
  viewChildren
} from '@angular/core';
import { createUiId } from '@vertexng/design-system-types';
import { UiIconComponent } from '../../data-display/ui-icon/ui-icon.component';

export type TabViewCompatSize = 'small' | 'medium' | 'large';

export interface TabViewCompatChangeEvent {
  index: number;
  header: string;
}

interface TabViewCompatPanelView {
  active: boolean;
  ariaLabel: string;
  badge: string | number | null;
  disabled: boolean;
  header: string;
  iconClass: string;
  index: number;
  panelId: string;
  tabId: string;
  tabIndex: number;
  template: TemplateRef<unknown>;
}

interface TabViewCompatView {
  ariaLabel: string;
  className: string;
  panelViews: TabViewCompatPanelView[];
}

@Component({
  selector: 'ui-tab-panel',
  standalone: true,
  imports: [],
  templateUrl: './ui-tab-panel.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-tab-panel.component.scss'
})
export class TabPanelCompatComponent {
  header = input<string>('');
  disabled = input<boolean>(false);
  icon = input<string>('');
  badge = input<string | number | null>(null);

  readonly content = viewChild.required<TemplateRef<unknown>>(TemplateRef);
}

@Component({
  selector: 'ui-tab-view',
  standalone: true,
  imports: [NgTemplateOutlet, UiIconComponent],
  templateUrl: './ui-tab-view.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-tab-view.component.scss'
})
export class TabViewCompatComponent {
  private readonly idPrefix = createUiId('ui-tab-view');
  private readonly panels = contentChildren(TabPanelCompatComponent);
  private readonly tabButtons = viewChildren<ElementRef<HTMLButtonElement>>('tabButton');

  scrollable = input<boolean>(false);
  size = input<TabViewCompatSize>('medium');
  ariaLabel = input<string>('Tabs');
  styleClass = input<string>('');
  activeIndex = model(0);

  tabChange = output<TabViewCompatChangeEvent>();

  panelsArray = signal<readonly TabPanelCompatComponent[]>([]);

  protected readonly panelViews = computed<TabViewCompatPanelView[]>(() => {
    const activeIndex = this.activeIndex();

    return this.panelsArray().map((panel, index) => {
      const header = panel.header();
      const badge = panel.badge();
      const active = activeIndex === index;

      return {
        active,
        ariaLabel: this.createPanelAriaLabel(header, badge),
        badge,
        disabled: panel.disabled(),
        header,
        iconClass: panel.icon(),
        index,
        panelId: `${this.idPrefix}-panel-${index}`,
        tabId: `${this.idPrefix}-tab-${index}`,
        tabIndex: active ? 0 : -1,
        template: panel.content()
      };
    });
  });
  protected readonly tabView = computed<TabViewCompatView>(() => ({
    ariaLabel: this.ariaLabel(),
    className: [
      'compat-tab-view',
      `compat-tab-view--${this.size()}`,
      this.scrollable() ? 'is-scrollable' : '',
      this.styleClass()
    ].filter(Boolean).join(' '),
    panelViews: this.panelViews()
  }));

  constructor() {
    effect(() => this.updatePanels());
  }

  protected selectTab(index: number): void {
    const panel = this.panelsArray()[index];
    if (!panel || panel.disabled() || this.activeIndex() === index) {
      return;
    }

    this.activeIndex.set(index);
    this.tabChange.emit({ index, header: panel.header() });
  }

  protected onTabKeydown(event: KeyboardEvent, index: number): void {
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
    if (nextIndex === -1) {
      return;
    }

    this.focusTab(nextIndex);
    this.selectTab(nextIndex);
  }

  private createPanelAriaLabel(header: string, badge: string | number | null): string {
    const badgeText = badge != null ? String(badge).trim() : '';
    return badgeText ? `${header}, ${badgeText}` : header;
  }

  private updatePanels(): void {
    const panels = this.panels();
    this.panelsArray.set(panels);
    const activeIndex = this.activeIndex();
    if (!panels[activeIndex] || panels[activeIndex].disabled()) {
      const nextIndex = panels.findIndex(panel => !panel.disabled());
      this.activeIndex.set(Math.max(0, nextIndex));
    }
  }

  private findEnabledIndex(currentIndex: number, direction: number | 'first' | 'last'): number {
    const panels = this.panelsArray();
    if (!panels.length) {
      return -1;
    }

    if (direction === 'first') {
      return panels.findIndex(panel => !panel.disabled());
    }

    if (direction === 'last') {
      for (let index = panels.length - 1; index >= 0; index -= 1) {
        if (!panels[index].disabled()) {
          return index;
        }
      }
      return -1;
    }

    for (let offset = 1; offset <= panels.length; offset += 1) {
      const index = (currentIndex + direction * offset + panels.length) % panels.length;
      if (!panels[index].disabled()) {
        return index;
      }
    }

    return currentIndex;
  }

  private focusTab(index: number): void {
    this.tabButtons()[index]?.nativeElement.focus();
  }
}
