import { Component, input, output, TemplateRef, ContentChild, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ScrollerModule } from 'primeng/scroller';
import { SkeletonModule } from 'primeng/skeleton';

@Component({
  selector: 'ui-virtual-scroller',
  standalone: true,
  imports: [CommonModule, ScrollerModule, SkeletonModule],
  templateUrl: './ui-virtual-scroller.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-virtual-scroller.component.scss'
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
