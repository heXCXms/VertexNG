import { Component, input, output, TemplateRef, ContentChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScrollerModule } from 'primeng/scroller';
import { SkeletonModule } from 'primeng/skeleton';

@Component({
  selector: 'ui-virtual-scroller',
  standalone: true,
  imports: [CommonModule, ScrollerModule, SkeletonModule],
  template: `
    <p-scroller
      [items]="items()"
      [itemSize]="itemSize()"
      [scrollHeight]="scrollHeight()"
      [scrollWidth]="scrollWidth()"
      [orientation]="orientation()"
      [numToleratedItems]="numToleratedItems()"
      [delay]="delay()"
      [lazy]="lazy()"
      [showLoader]="showLoader()"
      [loading]="loading()"
      [styleClass]="styleClass()"
      [style]="style()"
      (onLazyLoad)="onLazyLoadEvent($event)"
      (onScroll)="onScrollEvent($event)"
      (onScrollIndexChange)="onScrollIndexChangeEvent($event)"
    >
      <ng-template pTemplate="item" let-item let-options="options">
        @if (itemTemplate) {
          <ng-container *ngTemplateOutlet="itemTemplate; context: { $implicit: item, options: options }" />
        } @else {
          <div class="virtual-scroller-item" [style.height.px]="itemSize()">
            {{ item }}
          </div>
        }
      </ng-template>

      <ng-template pTemplate="loader" let-options="options">
        @if (loaderTemplate) {
          <ng-container *ngTemplateOutlet="loaderTemplate; context: { options: options }" />
        } @else {
          <div class="virtual-scroller-loader" [style.height.px]="itemSize()">
            <p-skeleton width="100%" [height]="(itemSize() - 10) + 'px'" />
          </div>
        }
      </ng-template>
    </p-scroller>
  `,
  styles: [`
    .virtual-scroller-item {
      display: flex;
      align-items: center;
      padding: 0 1rem;
      border-bottom: 1px solid white;
    }

    .virtual-scroller-loader {
      display: flex;
      align-items: center;
      padding: 0.5rem 1rem;
    }
  `]
})
export class UiVirtualScrollerComponent<T = any> {
  @ContentChild('item') itemTemplate?: TemplateRef<any>;
  @ContentChild('loader') loaderTemplate?: TemplateRef<any>;

  items = input<T[]>([]);
  itemSize = input<number>(50);
  scrollHeight = input<string>('400px');
  scrollWidth = input<string>('');
  orientation = input<'vertical' | 'horizontal' | 'both'>('vertical');
  numToleratedItems = input<number>(10);
  delay = input<number>(0);
  lazy = input<boolean>(false);
  showLoader = input<boolean>(false);
  loading = input<boolean>(false);
  styleClass = input<string>('');
  style = input<any>({});

  lazyLoad = output<any>();
  scroll = output<any>();
  scrollIndexChange = output<any>();

  onLazyLoadEvent(event: any): void {
    this.lazyLoad.emit(event);
  }

  onScrollEvent(event: any): void {
    this.scroll.emit(event);
  }

  onScrollIndexChangeEvent(event: any): void {
    this.scrollIndexChange.emit(event);
  }
}
