import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { form } from '@angular/forms/signals';
import { DesignSystem } from '@vertexng/design-system-types/mapper/DesignSystem';
import { type UIAutocompleteSelection } from '@vertexng/design-system-types';
import { UiFilterComponent, type UiFilterConfig, type UiFilterValues } from '@vertexng/design-system/material/forms/ui-filter/ui-filter.component';
import { type UiDateRangeValue } from '@vertexng/design-system/material/forms/ui-date-range/ui-date-range.component';
import { DocsPageComponent, type DocsPageSection } from '../docs-page/docs-page.component';
import { ExamplePreviewComponent } from '../shared/example-preview.component';
import { ExamplesLayoutComponent } from '../shared/examples-layout.component';
import { UIFilterExampleTemplate } from './filter-example-preview';

@Component({
  selector: 'app-filter-examples',
  standalone: true,
  imports: [DocsPageComponent, ExamplePreviewComponent, ExamplesLayoutComponent, UiFilterComponent],
  template: `
    <app-docs-page kicker="Forms" title="Filter" description="Config-driven enterprise filters composed from Signal Forms controls." [sections]="sections">
      <app-examples-layout title="Filter Builder" description="Search, select, autocomplete, date range, checkbox, dependency, reset, and submit behavior in one reusable surface." [columns]="1">
        <div summary class="filter-status">
          <span class="docs-status-chip">{{ status() }}</span>
          <code>{{ payload() }}</code>
        </div>
        <app-example-preview title="Enterprise filters" description="Typed configuration using existing design-system controls and Signal Forms fields." [htmlCode]="examples.enterprise.html" [tsCode]="examples.enterprise.ts">
          <div preview class="filter-preview">
            <ui-filter [configs]="filterConfig" layout="inline" [compactActions]="true" (filtersChanged)="recordChange($event)" (filtersSubmitted)="applyFilters($event)" (filtersReset)="resetFilters($event)" />
          </div>
        </app-example-preview>
      </app-examples-layout>
    </app-docs-page>
  `,
  styles: [`
    .filter-preview { width: 100%; min-width: 0; }
    .filter-status { display: flex; flex-wrap: wrap; align-items: center; gap: .625rem; min-width: 0; }
    .filter-status code { min-width: 0; padding: .4rem .625rem; border: 1px solid var(--ds-border); border-radius: var(--ds-control-radius); color: var(--ds-text-muted); overflow-wrap: anywhere; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class FilterExamplesComponent {
  protected readonly examples = UIFilterExampleTemplate;
  protected readonly status = signal('Waiting for filter interaction');
  protected readonly payload = signal('{}');
  private readonly model = signal({
    query: '',
    status: null as string | null,
    owner: null as UIAutocompleteSelection,
    period: { begin: null, end: null } as UiDateRangeValue,
    active: true
  });
  protected readonly fields = form(this.model);
  protected readonly filterConfig: readonly UiFilterConfig[] = [
    { key: 'query', kind: 'search', control: this.fields.query, label: 'Search records', placeholder: 'Name, ID, or reference', showClear: true, width: 'md' },
    { key: 'status', kind: 'select', control: this.fields.status, label: 'Status', placeholder: 'All statuses', options: [{ label: 'Open', value: 'open' }, { label: 'Pending', value: 'pending' }, { label: 'Closed', value: 'closed' }], searchable: true, showClear: true, width: 'sm' },
    { key: 'owner', kind: 'autocomplete', control: this.fields.owner, label: 'Owner', placeholder: 'Search owners', options: DesignSystem.toAutocomplete([{ id: 'maya', name: 'Maya Patel' }, { id: 'aarav', name: 'Aarav Shah' }, { id: 'sophia', name: 'Sophia Lee' }], { id: 'id', label: 'name' }), minQueryLength: 0, width: 'md' },
    { key: 'period', kind: 'date-range', control: this.fields.period, startKey: 'from', endKey: 'to', label: 'Created period', width: 'lg' },
    { key: 'active', kind: 'checkbox', control: this.fields.active, label: 'Active records only', defaultValue: true, width: 'sm' }
  ];
  protected readonly sections: DocsPageSection[] = [{ id: 'examples', label: 'Examples' }, { id: 'api', label: 'API' }];

  protected recordChange(values: UiFilterValues): void { this.status.set('Filters changed'); this.payload.set(JSON.stringify(values)); }
  protected applyFilters(values: UiFilterValues): void { this.status.set('Filters applied'); this.payload.set(JSON.stringify(values)); }
  protected resetFilters(values: UiFilterValues): void { this.status.set('Filters reset'); this.payload.set(JSON.stringify(values)); }
}
