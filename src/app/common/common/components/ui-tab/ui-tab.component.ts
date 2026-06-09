import {
  Component,
  input,
  model,
  output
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
  template: `
    <p-tabs
      [(value)]="valueModel"
      [scrollable]="scrollable()"
      [lazy]="lazy()"
      [selectOnFocus]="selectOnFocus()"
      [showNavigators]="showNavigators()"
    >
      <p-tablist>
        @for (tab of tabs(); track tab.value) {
          <p-tab
            [value]="tab.value"
            [disabled]="tab.disabled"
          >
            {{ tab.label }}
          </p-tab>
        }
      </p-tablist>

      <p-tabpanels>
        @for (tab of tabs(); track tab.value) {
          <p-tabpanel [value]="tab.value">
            <ng-container
              *ngTemplateOutlet="contentTemplate(); context: { $implicit: tab }"
            />
          </p-tabpanel>
        }
      </p-tabpanels>
    </p-tabs>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
    }
  `]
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
