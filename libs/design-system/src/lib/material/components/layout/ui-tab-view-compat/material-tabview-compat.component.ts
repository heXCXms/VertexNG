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

@Component({
  selector: 'ui-tab-panel',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ui-tab-panel.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-tab-panel.component.scss'
})
export class TabPanelCompatComponent {
  header = input<string>('');
  disabled = input<boolean>(false);

  @ViewChild(TemplateRef, {static: true}) content!: TemplateRef<unknown>;
}

@Component({
  selector: 'ui-tab-view',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './ui-tab-view.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-tab-view.component.scss'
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
