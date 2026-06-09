import {
  Component,
  input,
  model,
  output,
  ChangeDetectionStrategy
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { TabsModule } from 'primeng/tabs';

export interface UiTabItem {
  label: string;
  value: string | number;
  disabled?: boolean;
}

@Component({
  selector: 'ui-tabs',
  standalone: true,
  imports: [CommonModule, TabsModule],
  templateUrl: './ui-tab.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-tab.component.scss'
})
export class UiTabsComponent {

  tabs = input<UiTabItem[]>([]);

  scrollable = input(false);
  lazy = input(false);
  selectOnFocus = input(false);
  showNavigators = input(true);

  contentTemplate = input<any>(null);

  value = model<string | number>(0);

  valueModel = this.value;
}
