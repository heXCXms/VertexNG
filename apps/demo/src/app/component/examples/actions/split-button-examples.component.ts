import { ChangeDetectionStrategy, Component } from '@angular/core';
import { UiSplitButtonComponent } from '@angular-signal-form-design-system/design-system/material/actions/ui-split-button/ui-split-button.component';
import { MenuItem } from '@angular-signal-form-design-system/design-system-types/interface/MenuItem';
import { DocsPageComponent, DocsPageSection, DocsPageStat } from '../docs-page/docs-page.component';

@Component({
  selector: 'app-split-button-examples',
  standalone: true,
  imports: [DocsPageComponent, UiSplitButtonComponent],
  template: `
    <app-docs-page
      kicker="Actions"
      title="Split Button"
      description="Primary command plus a contextual menu for related actions."
      [sections]="sections"
      [stats]="stats"
    >
      <section id="basic" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Examples</span>
          <h2>Basic</h2>
          <p>Use when the primary action has related secondary commands.</p>
        </div>
        <div class="example-card">
          <div class="example-preview example-preview--wrap">
            <ui-split-button [items]="items" icon="pi pi-save" label="Save" />
            <ui-split-button [items]="items" [outlined]="true" icon="pi pi-cog" label="Actions" variant="secondary" />
            <ui-split-button [items]="items" label="Approve" variant="success" />
            <ui-split-button [items]="items" [rounded]="true" icon="pi pi-ellipsis-h" label="More" variant="info" />
          </div>
        </div>
      </section>

      <section id="states" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Examples</span>
          <h2>States</h2>
          <p>Disabled and compact variants keep menu behavior visible without changing the API.</p>
        </div>
        <div class="example-card">
          <div class="example-preview example-preview--wrap">
            <ui-split-button [items]="items" label="Disabled" [disabled]="true" />
            <ui-split-button [items]="items" label="Small" size="small" />
            <ui-split-button [items]="items" label="Large" size="large" variant="warn" />
          </div>
        </div>
      </section>
    </app-docs-page>
  `,
  changeDetection: ChangeDetectionStrategy.Eager
})
export class SplitButtonExamplesComponent {
  protected readonly items: MenuItem[] = [
    { label: 'Save draft', icon: 'pi pi-file' },
    { label: 'Save as template', icon: 'pi pi-copy' },
    { label: 'Archive', icon: 'pi pi-box' }
  ];

  protected readonly sections: DocsPageSection[] = [
    { id: 'basic', label: 'Basic' },
    { id: 'states', label: 'States' }
  ];

  protected readonly stats: DocsPageStat[] = [
    { value: 'Menu', label: 'Actions' },
    { value: '4', label: 'Variants' },
    { value: 'Typed', label: 'Items' }
  ];
}
