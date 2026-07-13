const exampleTypeScript = `export class TableExamplesComponent {
  private readonly customers = ['Acme Corp', 'Northwind', 'Globex', 'Initech', 'Umbrella', 'Stark Industries'];

  private readonly statuses = ['Processing', 'Ready', 'On hold'];

  private readonly stageOwners = ['Design', 'Engineering', 'QA', 'Operations', 'Support'];

  protected readonly rows: ProductRow[] = [
      { id: 1, name: 'Signal Forms Kit', category: 'Forms', status: 'active', price: 49, active: true },
      { id: 2, name: 'Overlay Pack', category: 'Overlays', status: 'pending', price: 29, active: false },
      { id: 3, name: 'Data Grid', category: 'Data', status: 'processing', price: 89, active: true },
      { id: 4, name: 'Feedback Set', category: 'Feedback', status: 'inactive', price: 19, active: false },
      { id: 5, name: 'Workflow Drawer', category: 'Overlays', status: 'active', price: 39, active: true },
      { id: 6, name: 'Validation Rules', category: 'Forms', status: 'processing', price: 59, active: true },
      { id: 7, name: 'Audit Timeline', category: 'Data', status: 'pending', price: 35, active: false },
      { id: 8, name: 'Notification Center', category: 'Feedback', status: 'active', price: 25, active: true }
    ];

  protected readonly groupedRows: ProductRow[] = [...this.rows].sort((first, second) => (
      first.category.localeCompare(second.category) || first.name.localeCompare(second.name)
    ));

  protected readonly orderQueue: OrderQueueItem[] = Array.from({ length: 1000 }, (_, index) => ({
      id: \`ORD-\${String(10000 + index)}\`,
      customer: this.customers[index % this.customers.length],
      status: this.statuses[index % this.statuses.length],
      amount: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(250 + index * 13),
      priority: index % 7 === 0 ? 'High' : index % 3 === 0 ? 'Medium' : 'Standard'
    }));

  protected readonly largeProductRows: ProductRow[] = Array.from({ length: 1000 }, (_, index) => {
      const base = this.rows[index % this.rows.length];
      return {
        ...base,
        id: index + 1,
        name: \`\${base.name} \${index + 1}\`,
        price: base.price + index
      };
    });

  protected readonly emptyQueue: OrderQueueItem[] = [];

  protected readonly disabledOrders = this.orderQueue.slice(0, 4);

  protected readonly workflowStages: WorkflowStage[] = Array.from({ length: 24 }, (_, index) => ({
      id: \`stage-\${index + 1}\`,
      label: \`Workflow Stage \${index + 1}\`,
      owner: this.stageOwners[index % this.stageOwners.length],
      count: 12 + index * 3,
      status: index % 4 === 0 ? 'Blocked' : index % 3 === 0 ? 'Review' : 'Active'
    }));

  protected readonly selectedOrder = signal<OrderQueueItem | null>({ ...this.orderQueue[4] });

  protected readonly selectedProduct = signal<ProductRow | null>(this.rows[2]);

  protected readonly selectedProducts = signal<ProductRow[]>([]);

  protected readonly advancedPresetId = signal('');

  protected readonly advancedColumnWidths = signal<TableColumnWidthState>({});

  protected readonly lastTableEvent = signal('Waiting for table interaction');

  protected readonly selectionEventSummary = signal('waiting');

  protected readonly virtualScrollerEvent = signal('Waiting for virtual scroll interaction');

  protected readonly trackByOrder = (_: number, item: OrderQueueItem): string => item.id;

  protected readonly trackByStage = (_: number, item: WorkflowStage): string => item.id;

  protected readonly orderItemLabel = (item: OrderQueueItem, index: number): string => (
      \`\${index + 1}. \${item.id}, \${item.customer}, \${item.status}, \${item.amount}\`
    );

  protected readonly stageItemLabel = (item: WorkflowStage, index: number): string => (
      \`\${index + 1}. \${item.label}, \${item.owner}, \${item.status}, \${item.count} items\`
    );

  protected readonly activePresetSummary = computed(() => (
      this.advancedStatePresets.find(preset => preset.id === this.advancedPresetId())?.label ?? 'Manual'
    ));

  protected readonly advancedColumnWidthSummary = computed(() => {
      const widths = this.advancedColumnWidths();
      const fields = Object.keys(widths);
      return fields.length ? fields.map(field => \`\${field}: \${widths[field]}px\`).join(', ') : 'default';
    });

  protected readonly columns: TableColumn[] = DesignSystem.toTable<ProductRow>([
      { field: 'name', header: 'Name', sortable: true, filterable: true },
      { field: 'category', header: 'Category', sortable: true, filterable: true },
      { field: 'status', header: 'Status', type: 'status', sortable: true, filterable: true },
      { field: 'price', header: 'Price', type: 'currency', align: 'right', sortable: true },
      { field: 'active', header: 'Active', type: 'boolean', align: 'center', sortable: true }
    ]);

  protected readonly advancedColumns: TableColumn[] = DesignSystem.toTable<ProductRow>([
      { field: 'name', header: 'Name', sortable: true, filterable: true, filterMatchMode: 'startsWith', frozen: true, width: '14rem' },
      { field: 'category', header: 'Category', sortable: true, filterable: true, width: '12rem' },
      { field: 'status', header: 'Status', type: 'status', sortable: true, filterable: true, filterMatchMode: 'equals', filterMatchModes: ['contains', 'equals', 'notEquals'], width: '10rem' },
      { field: 'price', header: 'Price', type: 'currency', align: 'right', sortable: true, filterable: true, filterMatchMode: 'gte', width: '10rem' },
      { field: 'active', header: 'Active', type: 'boolean', align: 'center', sortable: true, width: '9rem' },
      { field: 'actions', header: 'Actions', type: 'actions', align: 'right', width: '15rem' }
    ]);

  protected readonly advancedRowActions: TableRowAction<ProductRow>[] = [
      { id: 'inspect', label: 'Inspect', icon: 'eye' },
      { id: 'duplicate', label: 'Duplicate', icon: 'copy' },
      { id: 'retire', label: 'Retire', icon: 'ban', severity: 'danger', disabled: row => !row.active }
    ];

  protected readonly advancedStatePresets: TableStatePreset[] = [
      {
        id: 'operations-review',
        label: 'Operations Review',
        description: 'Pending operational records with lifecycle columns hidden.',
        filters: { status: 'pending' },
        filterMatchModes: { status: 'equals' },
        sortField: 'price',
        sortOrder: 'desc',
        columnOrder: ['category', 'status', 'name', 'price', 'active', 'actions'],
        columnVisibility: { active: false },
        columnWidths: { category: 188, name: 244, price: 144 },
        pageSize: 4
      },
      {
        id: 'forms-rollout',
        label: 'Forms Rollout',
        description: 'Forms category rollout view sorted by product name.',
        filters: { category: 'Forms' },
        filterMatchModes: { category: 'equals' },
        sortField: 'name',
        sortOrder: 'asc',
        columnOrder: ['name', 'category', 'status', 'price', 'active', 'actions'],
        columnVisibility: { active: true },
        columnWidths: { name: 260, category: 180 },
        pageSize: 8
      }
    ];

  protected readonly basicConfig: TableConfig = {
      globalFilter: true,
      columnFilters: true,
      paginator: true,
      rows: 5,
      scrollable: false,
      responsiveLayout: 'stack'
    };

  protected readonly selectionConfig: TableConfig = {
      globalFilter: false,
      paginator: false,
      selectionMode: 'multiple',
      scrollable: false,
      responsiveLayout: 'stack'
    };

  protected readonly pagedConfig: TableConfig = {
      globalFilter: false,
      paginator: true,
      rows: 2,
      rowsPerPageOptions: [2, 4],
      scrollable: false,
      responsiveLayout: 'stack'
    };

  protected readonly loadingConfig: TableConfig = {
      globalFilter: false,
      paginator: false,
      loading: true,
      scrollable: false,
      responsiveLayout: 'stack'
    };

  protected readonly emptyConfig: TableConfig = {
      globalFilter: false,
      paginator: false,
      emptyMessage: 'No products match the current view',
      scrollable: false,
      responsiveLayout: 'stack'
    };

  protected readonly advancedConfig: TableConfig = {
      globalFilter: true,
      columnFilters: true,
      filterMatchModeSelector: true,
      exportable: true,
      gridLines: true,
      resizableColumns: true,
      reorderableColumns: true,
      columnToggle: true,
      rowExpansion: true,
      rowExpansionMode: 'single',
      rowGroup: true,
      rowGroupField: 'category',
      stripedRows: false,
      selectionMode: 'single',
      dataKey: 'id',
      paginator: true,
      rows: 4,
      rowsPerPageOptions: [4, 8],
      scrollable: true,
      scrollHeight: '18rem',
      searchPlaceholder: 'Search products by name, category, or status',
      responsiveLayout: 'scroll'
    };

  protected readonly virtualTableConfig: TableConfig = {
      globalFilter: true,
      paginator: false,
      scrollable: true,
      scrollHeight: '22rem',
      virtualScroll: true,
      virtualScrollItemSize: 48,
      searchPlaceholder: 'Search 1,000 virtual rows',
      responsiveLayout: 'scroll'
    };

  protected recordTableEvent(label: string): void {
      this.lastTableEvent.set(label);
    }

  protected recordColumnResize(event: TableColumnResizeEvent): void {
      this.lastTableEvent.set(\`Column resized: \${event.field} \${event.width}px\`);
    }

  protected recordTableAction(event: TableRowActionEvent<ProductRow>): void {
      this.lastTableEvent.set(\`\${event.actionConfig.label}: \${event.row.name}\`);
    }

  protected recordTablePreset(event: TableStatePreset): void {
      this.lastTableEvent.set(\`View applied: \${event.label}\`);
    }

  protected recordSelectionState(event: TableSelectionChangeEvent<ProductRow>): void {
      const keys = event.selectedKeys.length ? event.selectedKeys.join(', ') : 'none';
      this.selectionEventSummary.set(\`\${event.source}: \${keys}\`);
    }

  protected recordVirtualLazyLoad(event: UiVirtualScrollerLazyLoadEvent): void {
      this.virtualScrollerEvent.set(\`rendered \${event.first + 1}-\${event.last} of \${event.itemCount}\`);
    }

  protected recordVirtualIndex(event: UiVirtualScrollerScrollIndexChangeEvent): void {
      this.virtualScrollerEvent.set(\`first visible \${event.first + 1} of \${event.itemCount}\`);
    }
}`;

export const UITableExampleTemplate = {
  table1: { html: `<ui-table caption="Product catalog" [data]="rows" [columns]="columns" [config]="basicConfig" />`, ts: exampleTypeScript },
  table2: { html: `<ui-table
              caption="Selectable product catalog"
              [data]="rows"
              [columns]="columns"
              [config]="selectionConfig"
              [(selection)]="selectedProducts"
              (selectionStateChange)="recordSelectionState($event)"
            />
            <div class="example-preview example-preview--wrap">
              <span class="docs-status-chip">Selected products: {{ selectedProducts().length }}</span>
              <span class="docs-status-chip">Selection event: {{ selectionEventSummary() }}</span>
            </div>`, ts: exampleTypeScript },
  table3: { html: `<ui-table caption="Paged product catalog" [data]="rows" [columns]="columns" [config]="pagedConfig" />`, ts: exampleTypeScript },
  table4: { html: `<ui-table caption="Loading product catalog" [data]="[]" [columns]="columns" [config]="loadingConfig" />`, ts: exampleTypeScript },
  table5: { html: `<ui-table caption="Empty product catalog" [data]="[]" [columns]="columns" [config]="emptyConfig" />`, ts: exampleTypeScript },
  table6: { html: `<ng-template #advancedGroup let-label="label" let-count="count">
            <span class="table-group">
              <strong>{{ label }}</strong>
              <span> {{ count }} products</span>
            </span>
          </ng-template>
          <ng-template #advancedExpansion let-product let-key="key">
            <div class="product-detail">
              <div>
                <span class="product-detail__label">Record</span>
                <strong>{{ key }} - {{ product.name }}</strong>
              </div>
              <div>
                <span class="product-detail__label">Category</span>
                <span>{{ product.category }}</span>
              </div>
              <div>
                <span class="product-detail__label">Status</span>
                <span>{{ product.status }}</span>
              </div>
              <div>
                <span class="product-detail__label">Lifecycle</span>
                <span>{{ product.active ? 'Available for rollout' : 'Requires review' }}</span>
              </div>
            </div>
          </ng-template>
          <ui-table
            caption="Advanced product catalog"
            [data]="groupedRows"
            [columns]="advancedColumns"
            [config]="advancedConfig"
            [rowActions]="advancedRowActions"
            [rowGroupTemplate]="advancedGroup"
            [rowExpansionTemplate]="advancedExpansion"
            [statePresets]="advancedStatePresets"
            [(selection)]="selectedProduct"
            [(columnWidths)]="advancedColumnWidths"
            [(activeStatePresetId)]="advancedPresetId"
            (export)="recordTableEvent('Export requested')"
            (filter)="recordTableEvent('Filters updated')"
            (page)="recordTableEvent('Page changed')"
            (sort)="recordTableEvent('Sort changed')"
            (statePresetApply)="recordTablePreset($event)"
            (rowSelect)="recordTableEvent('Row selected')"
            (rowUnselect)="recordTableEvent('Row unselected')"
            (selectionStateChange)="recordSelectionState($event)"
            (columnResize)="recordColumnResize($event)"
            (columnReorder)="recordTableEvent('Columns reordered')"
            (columnVisibilityChange)="recordTableEvent('Columns updated')"
            (rowExpand)="recordTableEvent('Row expanded')"
            (rowCollapse)="recordTableEvent('Row collapsed')"
            (actionClick)="recordTableAction($event)"
          />
          <div class="example-preview example-preview--wrap">
            <span class="docs-status-chip">Selected: {{ selectedProduct()?.name || 'none' }}</span>
            <span class="docs-status-chip">Table event: {{ lastTableEvent() }}</span>
            <span class="docs-status-chip">Selection event: {{ selectionEventSummary() }}</span>
            <span class="docs-status-chip">Widths: {{ advancedColumnWidthSummary() }}</span>
            <span class="docs-status-chip">View: {{ activePresetSummary() }}</span>
          </div>`, ts: exampleTypeScript },
  table7: { html: `<ui-table
              caption="Virtual product catalog"
              [data]="largeProductRows"
              [columns]="columns"
              [config]="virtualTableConfig"
            />`, ts: exampleTypeScript },
  table8: { html: `<ui-virtual-scroller
              ariaLabel="Order queue virtual list"
              [items]="orderQueue"
              [itemSize]="72"
              scrollHeight="22rem"
              [striped]="true"
              [dense]="true"
              [lazy]="true"
              [delay]="120"
              dataKey="id"
              selectionMode="single"
              [(selectedItem)]="selectedOrder"
              [trackBy]="trackByOrder"
              [itemAriaLabel]="orderItemLabel"
              (lazyLoad)="recordVirtualLazyLoad($event)"
              (scrollIndexChange)="recordVirtualIndex($event)"
            >
              <ng-template #item let-order let-options="options">
                <div class="tw-flex tw-w-full tw-min-w-0 tw-items-center tw-justify-between tw-gap-3">
                  <div class="tw-min-w-0">
                    <strong class="tw-block tw-truncate">{{ order.id }} - {{ order.customer }}</strong>
                    <span class="tw-block tw-truncate tw-text-sm tw-text-[var(--ds-text-muted)]">
                      {{ order.priority }} priority - {{ order.amount }}
                    </span>
                  </div>
                  <span class="status-pill" [class.status-pill--warn]="order.status === 'On hold'" [class.status-pill--success]="order.status === 'Ready'">
                    {{ order.status }}
                  </span>
                </div>
              </ng-template>
            </ui-virtual-scroller>
            <div class="example-preview example-preview--wrap">
              <span class="docs-status-chip">Selected order: {{ selectedOrder()?.id || 'none' }}</span>
              <span class="docs-status-chip">Virtual event: {{ virtualScrollerEvent() }}</span>
            </div>`, ts: exampleTypeScript },
  table9: { html: `<ui-virtual-scroller
              ariaLabel="Empty queue virtual list"
              [items]="emptyQueue"
              scrollHeight="10rem"
              emptyMessage="No queued orders"
            />`, ts: exampleTypeScript },
  table10: { html: `<ui-virtual-scroller
              ariaLabel="Loading queue virtual list"
              [items]="emptyQueue"
              scrollHeight="10rem"
              [loading]="true"
              loadingMessage="Loading queued orders"
            />`, ts: exampleTypeScript },
  table11: { html: `<ui-virtual-scroller
              ariaLabel="Disabled order queue virtual list"
              [items]="disabledOrders"
              [itemSize]="64"
              scrollHeight="10rem"
              dataKey="id"
              selectionMode="single"
              [disabled]="true"
              [selectedItem]="disabledOrders[1]"
              [trackBy]="trackByOrder"
              [itemAriaLabel]="orderItemLabel"
            >
              <ng-template #item let-order>
                <div class="tw-flex tw-w-full tw-min-w-0 tw-items-center tw-justify-between tw-gap-3">
                  <strong class="tw-min-w-0 tw-truncate">{{ order.id }} - {{ order.customer }}</strong>
                  <span class="status-pill">{{ order.status }}</span>
                </div>
              </ng-template>
            </ui-virtual-scroller>`, ts: exampleTypeScript },
  table12: { html: `<ui-virtual-scroller
              ariaLabel="Workflow stages horizontal virtual list"
              [items]="workflowStages"
              [itemSize]="184"
              orientation="horizontal"
              scrollHeight="8rem"
              [striped]="true"
              [trackBy]="trackByStage"
              [itemAriaLabel]="stageItemLabel"
            >
              <ng-template #item let-stage>
                <div class="workflow-stage">
                  <span class="workflow-stage__eyebrow">{{ stage.status }}</span>
                  <strong>{{ stage.label }}</strong>
                  <span>{{ stage.owner }} - {{ stage.count }} items</span>
                </div>
              </ng-template>
            </ui-virtual-scroller>`, ts: exampleTypeScript }
} as const;
