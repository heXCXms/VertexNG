const ts = `import { Component, signal } from '@angular/core';
import { form } from '@angular/forms/signals';

@Component({ standalone: true })
export class ExampleComponent {
  readonly model = signal({ value: null });
  readonly fields = form(this.model);
}`;

function example(html: string) { return { html, ts }; }

export const UINewComponentExampleTemplate = {
  tooltip: example(`<ui-tooltip text="Archive this record"><ui-button icon="archive" ariaLabel="Archive" /></ui-tooltip>`),
  breadcrumb: example(`<ui-breadcrumb [items]="breadcrumbs" (itemSelect)="navigate($event)" />`),
  paginator: example(`<ui-paginator [length]="240" [pageSize]="25" (page)="loadPage($event)" />`),
  accordion: example(`<ui-accordion [items]="sections" [content]="panel" />`),
  badge: example(`<ui-badge severity="success">Production</ui-badge>`),
  spinner: example(`<ui-spinner label="Loading records" [showLabel]="true" />`),
  loadingOverlay: example(`<ui-loading-overlay [loading]="loading()"><section>Account data</section></ui-loading-overlay>`),
  emptyState: example(`<ui-empty-state title="No invoices" description="Create an invoice or adjust your filters." />`),
  confirm: example(`<ui-confirm [(visible)]="confirmOpen" title="Delete invoice" message="This action cannot be undone." (confirm)="remove()" />`),
  segmented: example(`<ui-segmented-control [control]="fields.view" [options]="viewOptions" label="View" />`),
  rating: example(`<ui-rating [control]="fields.rating" label="Service quality" />`),
  signature: example(`<ui-signature [control]="fields.signature" label="Authorized signature" />`),
  dateTimeRange: example(`<ui-date-time-range [control]="fields.window" label="Maintenance window" />`),
  transferList: example(`<ui-transfer-list [control]="fields.members" [options]="people" label="Project members" />`),
  list: example(`<ui-list [items]="records" [itemTemplate]="record" selectionMode="single" />`),
  tree: example(`<ui-tree [nodes]="nodes" ariaLabel="Workspace navigation" />`),
  inlineBanner: example(`<ui-inline-banner severity="warning" title="Maintenance scheduled" message="Expect a brief interruption at 22:00." />`)
} as const;
