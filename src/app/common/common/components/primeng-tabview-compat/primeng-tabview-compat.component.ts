import {CommonModule} from '@angular/common';
import {
  AfterContentInit,
  Component,
  ContentChildren,
  input,
  QueryList,
  signal,
  TemplateRef,
  ViewChild
} from '@angular/core';
import {TabsModule} from 'primeng/tabs';

@Component({
  selector: 'p-tabPanel',
  standalone: true,
  imports: [CommonModule],
  template: `
    <ng-template>
      <ng-content />
    </ng-template>
  `
})
export class TabPanelCompatComponent {
  header = input<string>('');
  disabled = input<boolean>(false);

  @ViewChild(TemplateRef, {static: true}) content!: TemplateRef<unknown>;
}

@Component({
  selector: 'p-tabView',
  standalone: true,
  imports: [CommonModule, TabsModule],
  template: `
    <p-tabs [value]="activeIndex()" [scrollable]="scrollable()">
      <p-tablist>
        @for (panel of panelsArray(); track $index) {
          <p-tab [value]="$index" [disabled]="panel.disabled()">
            {{ panel.header() }}
          </p-tab>
        }
      </p-tablist>
      <p-tabpanels>
        @for (panel of panelsArray(); track $index) {
          <p-tabpanel [value]="$index">
            <ng-container *ngTemplateOutlet="panel.content" />
          </p-tabpanel>
        }
      </p-tabpanels>
    </p-tabs>
  `
})
export class TabViewCompatComponent implements AfterContentInit {
  scrollable = input<boolean>(false);
  activeIndex = signal(0);
  panelsArray = signal<TabPanelCompatComponent[]>([]);

  @ContentChildren(TabPanelCompatComponent) panels!: QueryList<TabPanelCompatComponent>;

  ngAfterContentInit(): void {
    this.updatePanels();
    this.panels.changes.subscribe(() => this.updatePanels());
  }

  private updatePanels(): void {
    this.panelsArray.set(this.panels.toArray());
  }
}
