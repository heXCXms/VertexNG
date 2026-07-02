import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TableColumn, TableConfig, UiTableComponent } from '@angular-signal-form-design-system/design-system/material/data-display/ui-table/ui-table.component';
import { DocsPageComponent, DocsPageSection, DocsPageStat } from '../docs-page/docs-page.component';

interface ProductRow {
  id: number;
  name: string;
  category: string;
  status: string;
  price: number;
  active: boolean;
}

@Component({
  selector: 'app-table-examples',
  standalone: true,
  imports: [DocsPageComponent, UiTableComponent],
  template: `
    <app-docs-page
      kicker="Data Display"
      title="Table"
      description="Dense data display with filtering, status rendering, selection, loading, and empty states."
      [sections]="sections"
      [stats]="stats"
    >
      <section id="basic" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Examples</span>
          <h2>Basic</h2>
          <p>Searchable table with status, currency, and boolean columns.</p>
        </div>
        <div class="example-card">
          <ui-table [data]="rows" [columns]="columns" [config]="basicConfig" />
        </div>
      </section>

      <section id="selection" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Examples</span>
          <h2>Selection & Loading</h2>
          <p>Multiple selection and skeleton loading mode.</p>
        </div>
        <div class="example-grid">
          <div class="example-card">
            <ui-table [data]="rows" [columns]="columns" [config]="selectionConfig" />
          </div>
          <div class="example-card">
            <ui-table [data]="[]" [columns]="columns" [config]="loadingConfig" />
          </div>
        </div>
      </section>
    </app-docs-page>
  `,
  changeDetection: ChangeDetectionStrategy.Eager
})
export class TableExamplesComponent {
  protected readonly rows: ProductRow[] = [
    { id: 1, name: 'Signal Forms Kit', category: 'Forms', status: 'active', price: 49, active: true },
    { id: 2, name: 'Overlay Pack', category: 'Overlays', status: 'pending', price: 29, active: false },
    { id: 3, name: 'Data Grid', category: 'Data', status: 'processing', price: 89, active: true },
    { id: 4, name: 'Feedback Set', category: 'Feedback', status: 'inactive', price: 19, active: false }
  ];

  protected readonly columns: TableColumn[] = [
    { field: 'name', header: 'Name' },
    { field: 'category', header: 'Category' },
    { field: 'status', header: 'Status', type: 'status' },
    { field: 'price', header: 'Price', type: 'currency', align: 'right' },
    { field: 'active', header: 'Active', type: 'boolean', align: 'center' }
  ];

  protected readonly basicConfig: TableConfig = {
    globalFilter: true,
    paginator: false,
    scrollable: false
  };

  protected readonly selectionConfig: TableConfig = {
    globalFilter: false,
    paginator: false,
    selectionMode: 'multiple',
    scrollable: false
  };

  protected readonly loadingConfig: TableConfig = {
    globalFilter: false,
    paginator: false,
    loading: true,
    scrollable: false
  };

  protected readonly sections: DocsPageSection[] = [
    { id: 'basic', label: 'Basic' },
    { id: 'selection', label: 'Selection' }
  ];

  protected readonly stats: DocsPageStat[] = [
    { value: 'Dense', label: 'Rows' },
    { value: 'Search', label: 'Filter' },
    { value: 'State', label: 'Loading' }
  ];
}
