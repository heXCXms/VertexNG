function snippet(html: string, ts: string) {
  return { html, ts };
}

export const UINewComponentExampleTemplate = {
  tooltip: snippet(
    `<ui-tooltip text="Archive this record">
  <ui-button icon="archive" ariaLabel="Archive" />
</ui-tooltip>`,
    `import { UiButtonComponent, UiTooltipComponent } from '@vertexng/design-system';

export class RecordActionsComponent {}`
  ),
  breadcrumb: snippet(
    `<ui-breadcrumb [items]="breadcrumbs" (itemSelect)="navigate($event)" />`,
    `import { UiBreadcrumbItem } from '@vertexng/design-system';

export class WorkspaceBreadcrumbComponent {
  readonly breadcrumbs: UiBreadcrumbItem[] = [
    { label: 'Workspace', url: '/' },
    { label: 'Projects', url: '/projects' },
    { label: 'Migration' }
  ];

  navigate(item: UiBreadcrumbItem): void {
    console.info('Selected breadcrumb', item.label);
  }
}`
  ),
  paginator: snippet(
    `<ui-paginator
  [length]="240"
  [pageSize]="25"
  [pageSizeOptions]="[10, 25, 50]"
  (page)="loadPage($event)"
/>`,
    `import { signal } from '@angular/core';
import { PageEvent } from '@angular/material/paginator';

export class ResultsPaginatorComponent {
  readonly page = signal({ index: 0, size: 25 });

  loadPage(event: PageEvent): void {
    this.page.set({ index: event.pageIndex, size: event.pageSize });
  }
}`
  ),
  accordion: snippet(
    `<ui-accordion [items]="sections" [content]="panel" [multiple]="true" />

<ng-template #panel let-item>
  <p>{{ item.description }}</p>
</ng-template>`,
    `import { UiAccordionItem } from '@vertexng/design-system';

export class HelpAccordionComponent {
  readonly sections: UiAccordionItem[] = [
    { id: 'overview', title: 'Overview', description: 'Purpose and usage', expanded: true },
    { id: 'accessibility', title: 'Accessibility', description: 'Keyboard behavior' }
  ];
}`
  ),
  badge: snippet(
    `<ui-badge severity="success">Production</ui-badge>`,
    `import { UiBadgeComponent } from '@vertexng/design-system';

export class ReleaseStatusComponent {}`
  ),
  spinner: snippet(
    `<ui-spinner label="Loading records" [showLabel]="true" />`,
    `import { UiSpinnerComponent } from '@vertexng/design-system';

export class RecordsLoadingComponent {}`
  ),
  loadingOverlay: snippet(
    `<ui-loading-overlay [loading]="loading()" loadingLabel="Loading account data">
  <section>Account data</section>
</ui-loading-overlay>`,
    `import { signal } from '@angular/core';

export class AccountSummaryComponent {
  readonly loading = signal(true);
}`
  ),
  emptyState: snippet(
    `<ui-empty-state
  title="No invoices"
  description="Create an invoice or adjust your filters."
>
  <ui-button label="Create invoice" (onClick)="createInvoice()" />
</ui-empty-state>`,
    `export class InvoiceEmptyStateComponent {
  createInvoice(): void {
    console.info('Open the invoice workflow');
  }
}`
  ),
  confirm: snippet(
    `<ui-button label="Delete invoice" severity="danger" (onClick)="confirmOpen.set(true)" />
<ui-confirm
  [(visible)]="confirmOpen"
  title="Delete invoice"
  message="This action cannot be undone."
  (confirm)="removeInvoice()"
/>`,
    `import { signal } from '@angular/core';

export class DeleteInvoiceComponent {
  readonly confirmOpen = signal(false);

  removeInvoice(): void {
    this.confirmOpen.set(false);
  }
}`
  ),
  segmented: snippet(
    `<ui-segmented-control
  [control]="fields.view"
  [options]="viewOptions"
  label="View"
/>`,
    `import { signal } from '@angular/core';
import { form } from '@angular/forms/signals';

export class ViewSelectorComponent {
  readonly model = signal({ view: 'grid' });
  readonly fields = form(this.model);
  readonly viewOptions = [
    { label: 'Grid', value: 'grid', icon: 'grid' },
    { label: 'List', value: 'list', icon: 'list' }
  ];
}`
  ),
  rating: snippet(
    `<ui-rating
  [control]="fields.rating"
  label="Service quality"
  hint="Rate from one to five"
/>`,
    `import { signal } from '@angular/core';
import { form } from '@angular/forms/signals';

export class ServiceRatingComponent {
  readonly model = signal({ rating: 3 });
  readonly fields = form(this.model);
}`
  ),
  signature: snippet(
    `<ui-signature
  [control]="fields.signature"
  label="Authorized signature"
/>`,
    `import { signal } from '@angular/core';
import { form, required } from '@angular/forms/signals';

export class ApprovalSignatureComponent {
  readonly model = signal({ signature: '' });
  readonly fields = form(this.model, path => {
    required(path.signature, { message: 'Add an authorized signature' });
  });
}`
  ),
  dateTimeRange: snippet(
    `<ui-date-time-range
  [control]="fields.window"
  label="Maintenance window"
  hint="Select the start and end date and time"
/>`,
    `import { signal } from '@angular/core';
import { form } from '@angular/forms/signals';
import { UiDateTimeRangeValue } from '@vertexng/design-system';

export class MaintenanceWindowComponent {
  readonly model = signal({
    window: { start: null, end: null } as UiDateTimeRangeValue
  });
  readonly fields = form(this.model);
}`
  ),
  transferList: snippet(
    `<ui-transfer-list
  [control]="fields.members"
  [options]="people"
  label="Project members"
  sourceLabel="Available"
  targetLabel="Assigned"
/>`,
    `import { signal } from '@angular/core';
import { form } from '@angular/forms/signals';

export class ProjectMembersComponent {
  readonly model = signal({ members: ['1'] });
  readonly fields = form(this.model);
  readonly people = [
    { id: '1', label: 'Aarav Shah', description: 'Engineering' },
    { id: '2', label: 'Maya Patel', description: 'Design' }
  ];
}`
  ),
  list: snippet(
    `<ui-list
  [items]="records"
  [itemTemplate]="record"
  selectionMode="single"
  (itemSelect)="selectedId.set($event.id)"
/>

<ng-template #record let-item>
  <strong>{{ item.name }}</strong>
</ng-template>`,
    `import { signal } from '@angular/core';

export class ProjectListComponent {
  readonly selectedId = signal<string | null>(null);
  readonly records = [
    { id: '1', name: 'Northwind renewal', status: 'Active' },
    { id: '2', name: 'Contoso migration', status: 'Planning' }
  ];
}`
  ),
  tree: snippet(
    `<ui-tree
  [nodes]="nodes"
  ariaLabel="Workspace navigation"
  (nodeSelect)="selectedNode.set($event.id)"
/>`,
    `import { signal } from '@angular/core';
import { UiTreeNode } from '@vertexng/design-system';

export class WorkspaceTreeComponent {
  readonly selectedNode = signal<string | null>(null);
  readonly nodes: UiTreeNode[] = [{
    id: 'workspace',
    label: 'Workspace',
    children: [{ id: 'projects', label: 'Projects' }]
  }];
}`
  ),
  inlineBanner: snippet(
    `<ui-inline-banner
  severity="warning"
  title="Maintenance scheduled"
  message="Expect a brief interruption at 22:00."
  actionLabel="View details"
  [dismissible]="true"
  (action)="openMaintenanceDetails()"
/>`,
    `export class MaintenanceBannerComponent {
  openMaintenanceDetails(): void {
    console.info('Open maintenance details');
  }
}`
  )
} as const;
