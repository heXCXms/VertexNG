import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { UiCardComponent } from '@angular-signal-form-design-system/design-system/material/layout/ui-card/ui-card.component';
import { UiDividerComponent } from '@angular-signal-form-design-system/design-system/material/layout/ui-divider/ui-divider.component';
import { UiTabsComponent, UiTabItem } from '@angular-signal-form-design-system/design-system/material/layout/ui-tab/ui-tab.component';
import { DocsPageComponent, DocsPageSection, DocsPageStat } from '../docs-page/docs-page.component';

@Component({
  selector: 'app-layout-examples',
  standalone: true,
  imports: [DocsPageComponent, UiCardComponent, UiDividerComponent, UiTabsComponent],
  template: `
    <app-docs-page
      kicker="Layout"
      title="Layout"
      description="Reusable layout primitives for framed content, dividers, and section switching."
      [sections]="sections"
      [stats]="stats"
    >
      <section id="cards" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Examples</span>
          <h2>Cards</h2>
          <p>Framed repeated items and compact content grouping.</p>
        </div>
        <div class="example-grid">
          <ui-card header="Profile" subheader="Compact card">
            <p class="muted-copy">Cards are used for repeated items and genuinely framed tool surfaces.</p>
          </ui-card>
          <ui-card header="Review" subheader="Secondary card">
            <p class="muted-copy">Use unframed page sections for main documentation blocks.</p>
          </ui-card>
        </div>
      </section>

      <section id="divider-tabs" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Examples</span>
          <h2>Divider & Tabs</h2>
          <p>Section separation and compact local navigation.</p>
        </div>
        <div class="example-card feedback-stack">
          <ui-divider label="Section" />
          <ui-tabs [tabs]="tabs" [(value)]="activeTab" />
          <p class="muted-copy">Selected tab: {{ activeTab() }}</p>
        </div>
      </section>
    </app-docs-page>
  `,
  changeDetection: ChangeDetectionStrategy.Eager
})
export class LayoutExamplesComponent {
  protected readonly activeTab = signal<string | number>('overview');

  protected readonly tabs: UiTabItem[] = [
    { label: 'Overview', value: 'overview' },
    { label: 'Usage', value: 'usage' },
    { label: 'API', value: 'api' }
  ];

  protected readonly sections: DocsPageSection[] = [
    { id: 'cards', label: 'Cards' },
    { id: 'divider-tabs', label: 'Divider & Tabs' }
  ];

  protected readonly stats: DocsPageStat[] = [
    { value: 'Card', label: 'Frame' },
    { value: 'Tab', label: 'Switch' },
    { value: 'Line', label: 'Divider' }
  ];
}
