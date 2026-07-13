export const UIFilterExampleTemplate = {
  enterprise: {
    html: `<ui-filter
  [configs]="filterConfig"
  layout="inline"
  [compactActions]="true"
  (filtersSubmitted)="applyFilters($event)"
  (filtersReset)="resetFilters($event)"
/>`,
    ts: `readonly model = signal({
  query: '', status: null, owner: null,
  period: { begin: null, end: null }, active: true
});
readonly fields = form(this.model);

readonly filterConfig: UiFilterConfig[] = [
  { key: 'query', kind: 'search', control: this.fields.query, label: 'Search' },
  { key: 'status', kind: 'select', control: this.fields.status, options: statusOptions },
  { key: 'owner', kind: 'autocomplete', control: this.fields.owner, options: ownerOptions },
  {
    key: 'period', kind: 'date-range',
    startKey: 'from', endKey: 'to',
    control: this.fields.period
  },
  { key: 'active', kind: 'checkbox', control: this.fields.active, label: 'Active only' }
];`
  }
} as const;
