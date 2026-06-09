import {CommonModule} from '@angular/common';
import {
  AfterContentInit,
  Component,
  ContentChildren,
  input,
  QueryList,
  signal,
  TemplateRef,
  ViewChild,
  ChangeDetectionStrategy
} from '@angular/core';
import {TabsModule} from 'primeng/tabs';

@Component({
  selector: 'p-tabPanel',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './p-tab-panel.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './p-tab-panel.component.scss'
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
  templateUrl: './p-tab-view.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './p-tab-view.component.scss'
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
