import { UiIconComponent } from '../ui-icon/ui-icon.component';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  TemplateRef,
  TrackByFunction,
  computed,
  contentChild,
  inject,
  input,
  model,
  output,
  viewChild
} from '@angular/core';
import { NgStyle, NgTemplateOutlet } from '@angular/common';
import { CdkVirtualScrollViewport, ScrollingModule } from '@angular/cdk/scrolling';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { createUiId } from '@vertexng/design-system-types';
import { Subject, switchMap } from 'rxjs';
import { uiDelayedValue } from '../../shared/delayed-value';

export type UiVirtualScrollerOrientation = 'vertical' | 'horizontal' | 'both';
export type UiVirtualScrollerSelectionMode = 'none' | 'single';
export type UiVirtualScrollerStyle = Record<string, string | number | null | undefined>;
export type UiVirtualScrollerItemLabel<T> = (item: T, index: number) => string;

export interface UiVirtualScrollerLazyLoadEvent {
  first: number;
  last: number;
  itemCount: number;
  visibleItemCount: number;
}

export interface UiVirtualScrollerScrollIndexChangeEvent {
  first: number;
  itemCount: number;
}

interface UiVirtualScrollerItemTemplateContext<T> {
  $implicit: T;
  index: number;
  count: number;
  selected: boolean;
  options: {
    index: number;
    count: number;
    first: boolean;
    last: boolean;
    even: boolean;
    odd: boolean;
    selected: boolean;
  };
}

interface UiVirtualScrollerItemView<T> {
  item: T;
  index: number;
  id: string;
  height: number | null;
  width: number | null;
  label: string;
  selected: boolean;
  ariaSelected: boolean | null;
  tabIndex: number | null;
  context: UiVirtualScrollerItemTemplateContext<T>;
}

interface UiVirtualScrollerEmptyTemplateContext {
  message: string;
}

interface UiVirtualScrollerLoaderTemplateContext {
  options: {
    itemSize: number;
  };
}

function defaultVirtualScrollerItemLabel<T>(item: T, index: number): string {
  if (item == null) {
    return `Item ${index + 1}`;
  }

  if (typeof item !== 'object') {
    return `Item ${index + 1}: ${String(item)}`;
  }

  const record = item as Record<string, unknown>;
  const readableValue = record['label'] ?? record['name'] ?? record['title'] ?? record['id'];

  return readableValue == null ? `Item ${index + 1}` : `Item ${index + 1}: ${String(readableValue)}`;
}

@Component({
  selector: 'ui-virtual-scroller',
  standalone: true,
  imports: [UiIconComponent, NgStyle, NgTemplateOutlet, ScrollingModule],
  templateUrl: './ui-virtual-scroller.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-virtual-scroller.component.scss'
})
export class UiVirtualScrollerComponent<T = unknown> implements AfterViewInit {
  private readonly destroyRef = inject(DestroyRef);
  protected readonly itemTemplate = contentChild<TemplateRef<unknown>>('item');
  protected readonly loaderTemplate = contentChild<TemplateRef<unknown>>('loader');
  protected readonly emptyTemplate = contentChild<TemplateRef<unknown>>('empty');
  private readonly viewport = viewChild(CdkVirtualScrollViewport);
  private readonly lazyLoadRequests = new Subject<UiVirtualScrollerLazyLoadEvent>();

  scrollerId = input<string>(createUiId('ui-virtual-scroller'));
  items = input<T[]>([]);
  itemSize = input<number>(50);
  scrollHeight = input<string>('400px');
  scrollWidth = input<string>('');
  orientation = input<UiVirtualScrollerOrientation>('vertical');
  numToleratedItems = input<number>(10);
  delay = input<number>(0);
  lazy = input<boolean>(false);
  showLoader = input<boolean>(false);
  loading = input<boolean>(false);
  disabled = input<boolean>(false);
  bordered = input<boolean>(true);
  striped = input<boolean>(false);
  dense = input<boolean>(false);
  selectionMode = input<UiVirtualScrollerSelectionMode>('none');
  dataKey = input<string>('');
  emptyMessage = input<string>('No records found');
  loadingMessage = input<string>('Loading records');
  ariaLabel = input<string>('Virtual list');
  role = input<string>('');
  itemRole = input<string>('');
  itemAriaLabel = input<UiVirtualScrollerItemLabel<T>>(defaultVirtualScrollerItemLabel);
  styleClass = input<string>('');
  style = input<UiVirtualScrollerStyle>({});
  trackBy = input<TrackByFunction<T>>((_, item) => item);

  selectedItem = model<T | null>(null);

  lazyLoad = output<UiVirtualScrollerLazyLoadEvent>();
  scroll = output<Event>();
  scrollIndexChange = output<UiVirtualScrollerScrollIndexChangeEvent>();
  itemSelected = output<T>();

  protected readonly safeItemSize = computed(() => Math.max(24, Number(this.itemSize()) || 50));
  protected readonly resolvedOrientation = computed<'vertical' | 'horizontal'>(() => this.orientation() === 'horizontal' ? 'horizontal' : 'vertical');
  protected readonly isLoading = computed(() => this.loading() || this.showLoader());
  protected readonly hasItems = computed(() => this.items().length > 0);
  protected readonly itemCount = computed(() => this.items().length);
  protected readonly statusId = computed(() => `${this.scrollerId()}-status`);
  protected readonly isSelectable = computed(() => this.selectionMode() === 'single' && !this.disabled());
  protected readonly resolvedRole = computed(() => this.role() || (this.selectionMode() === 'single' ? 'listbox' : 'list'));
  protected readonly resolvedItemRole = computed(() => this.itemRole() || (this.selectionMode() === 'single' ? 'option' : 'listitem'));
  protected readonly statusText = computed(() => {
    if (this.isLoading()) {
      return this.loadingMessage();
    }

    return this.hasItems() ? `${this.itemCount()} records available` : this.emptyMessage();
  });
  protected readonly minBufferPx = computed(() => this.safeItemSize() * Math.max(0, Math.floor(this.numToleratedItems())));
  protected readonly maxBufferPx = computed(() => this.safeItemSize() * Math.max(1, Math.floor(this.numToleratedItems()) * 2));
  protected readonly viewportClass = computed(() => [
    `ui-virtual-scroller--${this.resolvedOrientation()}`,
    this.bordered() ? 'ui-virtual-scroller--bordered' : '',
    this.striped() ? 'ui-virtual-scroller--striped' : '',
    this.dense() ? 'ui-virtual-scroller--dense' : '',
    this.disabled() ? 'ui-virtual-scroller--disabled' : '',
    this.isLoading() ? 'ui-virtual-scroller--loading' : '',
    this.styleClass()
  ].filter(Boolean).join(' '));
  protected readonly itemViews = computed<UiVirtualScrollerItemView<T>[]>(() => {
    const items = this.items();
    const count = items.length;
    const itemSize = this.safeItemSize();
    const isVertical = this.resolvedOrientation() === 'vertical';
    const isSingleSelection = this.selectionMode() === 'single';
    const isSelectable = this.isSelectable();
    const selectedIdentity = this.itemIdentity(this.selectedItem());
    const labelFactory = this.itemAriaLabel();

    return items.map((item, index) => {
      const selected = isSingleSelection && selectedIdentity === this.itemIdentity(item);
      const context: UiVirtualScrollerItemTemplateContext<T> = {
        $implicit: item,
        index,
        count,
        selected,
        options: {
          index,
          count,
          first: index === 0,
          last: index === count - 1,
          even: index % 2 === 0,
          odd: index % 2 !== 0,
          selected
        }
      };

      return {
        item,
        index,
        id: `${this.scrollerId()}-item-${index}`,
        height: isVertical ? itemSize : null,
        width: isVertical ? null : itemSize,
        label: labelFactory(item, index),
        selected,
        ariaSelected: isSingleSelection ? selected : null,
        tabIndex: isSelectable && (this.selectedItem() == null || selected) ? 0 : isSelectable ? -1 : null,
        context
      };
    });
  });
  protected readonly emptyTemplateContext = computed<UiVirtualScrollerEmptyTemplateContext>(() => ({ message: this.emptyMessage() }));
  protected readonly loaderTemplateContext = computed<UiVirtualScrollerLoaderTemplateContext>(() => ({ options: { itemSize: this.safeItemSize() } }));

  protected readonly trackByItemView: TrackByFunction<UiVirtualScrollerItemView<T>> = (_, view) => this.trackBy()(view.index, view.item);

  ngAfterViewInit(): void {
    this.lazyLoadRequests
      .pipe(
        switchMap(event => uiDelayedValue(event, this.delay())),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(event => this.lazyLoad.emit(event));

    this.viewport()?.renderedRangeStream
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(range => {
        if (!this.lazy()) {
          return;
        }

        this.queueLazyLoad({
          first: range.start,
          last: range.end,
          itemCount: this.itemCount(),
          visibleItemCount: range.end - range.start
        });
      });
  }

  onScrollEvent(event: Event): void {
    this.scroll.emit(event);
  }

  onScrollIndexChangeEvent(first: number): void {
    this.scrollIndexChange.emit({ first, itemCount: this.itemCount() });
  }

  selectItem(item: T): void {
    if (this.disabled() || this.selectionMode() !== 'single') {
      return;
    }

    this.selectedItem.set(item);
    this.itemSelected.emit(item);
  }

  onItemKeydown(event: KeyboardEvent, item: T): void {
    if (!this.isSelectable()) {
      return;
    }

    if (event.key !== 'Enter' && event.key !== ' ') {
      return;
    }

    event.preventDefault();
    this.selectItem(item);
  }

  scrollToIndex(index: number, behavior: ScrollBehavior = 'smooth'): void {
    this.viewport()?.scrollToIndex(Math.max(0, index), behavior);
  }

  private queueLazyLoad(event: UiVirtualScrollerLazyLoadEvent): void {
    this.lazyLoadRequests.next(event);
  }

  private itemIdentity(item: T | null): unknown {
    if (item == null) {
      return null;
    }

    const key = this.dataKey();
    return key ? (item as Record<string, unknown>)[key] : item;
  }
}
