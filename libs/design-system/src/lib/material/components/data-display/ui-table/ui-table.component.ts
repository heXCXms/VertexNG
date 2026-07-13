import { Component, input, output, model, computed, signal, TemplateRef, ChangeDetectionStrategy, DestroyRef, ElementRef, Injector, afterNextRender, inject, viewChild, viewChildren } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { CdkDragDrop, DragDropModule } from '@angular/cdk/drag-drop';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { createUiId } from '@vertexng/design-system-types';
import { uiCheckboxChecked, uiInputValue, uiSelectValue } from '../../shared/dom-event-value';
import { UiPointerDragListeners } from '../../shared/pointer-drag-listeners';
import { UiIconComponent } from '../ui-icon/ui-icon.component';

export type TableFilterMatchMode = 'contains' | 'startsWith' | 'endsWith' | 'equals' | 'notEquals' | 'lt' | 'lte' | 'gt' | 'gte';
export type TableColumnWidthState = Record<string, number>;
export type TableRowActionSeverity = 'primary' | 'secondary' | 'danger';

export interface TableColumn {
  field: string;
  header: string;
  sortable?: boolean;
  filterable?: boolean;
  filterMatchMode?: TableFilterMatchMode;
  filterMatchModes?: TableFilterMatchMode[];
  visible?: boolean;
  toggleable?: boolean;
  type?: 'text' | 'number' | 'date' | 'currency' | 'boolean' | 'status' | 'avatar' | 'actions' | 'template';
  width?: string;
  align?: 'left' | 'center' | 'right';
  frozen?: boolean;
  template?: TemplateRef<unknown>;
}

export interface TableConfig {
  paginator?: boolean;
  rows?: number;
  rowsPerPageOptions?: number[];
  showCurrentPageReport?: boolean;
  selectionMode?: 'single' | 'multiple' | null;
  globalFilter?: boolean;
  globalFilterMatchMode?: TableFilterMatchMode;
  columnFilters?: boolean;
  filterMatchModeSelector?: boolean;
  exportable?: boolean;
  stripedRows?: boolean;
  gridLines?: boolean;
  scrollable?: boolean;
  scrollHeight?: string;
  virtualScroll?: boolean;
  virtualScrollItemSize?: number;
  loading?: boolean;
  emptyMessage?: string;
  searchPlaceholder?: string;
  dataKey?: string;
  lazy?: boolean;
  resizableColumns?: boolean;
  reorderableColumns?: boolean;
  columnToggle?: boolean;
  rowExpansion?: boolean;
  rowExpansionMode?: 'single' | 'multiple';
  rowGroup?: boolean;
  rowGroupField?: string;
  responsiveLayout?: 'scroll' | 'stack';
}

export interface TableFilterEvent {
  globalFilter: string;
  filters: Record<string, string>;
  globalFilterMatchMode?: TableFilterMatchMode;
  filterMatchModes?: Record<string, TableFilterMatchMode>;
}

export interface TableLazyLoadEvent extends TableFilterEvent {
  first: number;
  rows: number;
  sortField: string | null;
  sortOrder: 'asc' | 'desc' | null;
}

export interface TableColumnResizeEvent {
  field: string;
  width: number;
  widths: TableColumnWidthState;
  originalEvent: PointerEvent | KeyboardEvent;
}

export interface TableColumnReorderEvent {
  columns: TableColumn[];
  order: string[];
  movedField: string;
  previousIndex: number;
  currentIndex: number;
}

export interface TableColumnVisibilityChangeEvent {
  columns: TableColumn[];
  visibleFields: string[];
  hiddenFields: string[];
}

export interface TableStatePreset {
  id: string;
  label: string;
  description?: string;
  globalFilter?: string;
  filters?: Record<string, string>;
  filterMatchModes?: Record<string, TableFilterMatchMode>;
  sortField?: string | null;
  sortOrder?: 'asc' | 'desc' | null;
  columnOrder?: string[];
  columnVisibility?: Record<string, boolean>;
  columnWidths?: TableColumnWidthState;
  pageSize?: number;
}

export interface TableRowAction<T = unknown> {
  id: string;
  label: string;
  icon?: string;
  severity?: TableRowActionSeverity;
  disabled?: boolean | ((row: T) => boolean);
  hidden?: boolean | ((row: T) => boolean);
}

export interface TableRowActionEvent<T> {
  action: string;
  actionConfig: TableRowAction<T>;
  row: T;
}

export interface TableSelectionChangeEvent<T> {
  selection: T | T[] | null;
  selectedRows: T[];
  selectedKeys: Array<string | number>;
  checked: boolean;
  source: 'row' | 'header';
  changedRow?: T;
  changedKey?: string | number;
}

export interface TableRowExpansionContext<T> {
  $implicit: T;
  expanded: boolean;
  key: string | number;
  row: T;
}

export interface TableRowExpansionEvent<T> {
  expanded: boolean;
  key: string | number;
  row: T;
}

export interface TableRowGroupContext<T> {
  $implicit: unknown;
  count: number;
  field: string;
  label: string;
  rows: T[];
  value: unknown;
}

export interface TableCellTemplateContext<T> {
  $implicit: T;
  column: TableColumn;
}

interface TableColumnToggleView {
  column: TableColumn;
  checked: boolean;
  disabled: boolean;
  label: string;
}

interface TableStatePresetView {
  description: string;
  id: string;
  label: string;
}

interface TableActiveFilterChipView {
  field: string | null;
  id: string;
  label: string;
  removeLabel: string;
  value: string;
}

interface TableColumnView {
  column: TableColumn;
  align: 'left' | 'center' | 'right';
  dragLabel: string;
  filterId: string;
  filterMatchMode: TableFilterMatchMode;
  filterMatchModeOptions: TableFilterMatchModeOption[];
  filterValue: string;
  frozen: boolean;
  frozenLeft: string | null;
  moveLeftLabel: string;
  moveRightLabel: string;
  resizeLabel: string;
  resizeValue: number;
  resizeValueText: string;
  sortAriaSort: 'ascending' | 'descending' | 'none';
  sortIcon: string;
  sortLabel: string;
  width: string | null;
}

interface TableFilterMatchModeOption {
  label: string;
  value: TableFilterMatchMode;
}

interface TableCellView<T = unknown> {
  align: 'left' | 'center' | 'right';
  actions: TableRowActionView<T>[];
  avatarAlt: string;
  booleanValue: boolean;
  column: TableColumn;
  templateContext: TableCellTemplateContext<T>;
  displayValue: string;
  frozen: boolean;
  frozenLeft: string | null;
  statusClass: string;
  value: unknown;
  width: string | null;
}

interface TableRowActionView<T> {
  action: TableRowAction<T>;
  ariaLabel: string;
  disabled: boolean;
  icon: string | null;
  id: string;
  label: string;
  severity: TableRowActionSeverity;
}

interface TableRowGroupView<T> {
  count: number;
  context: TableRowGroupContext<T>;
  field: string;
  label: string;
  rows: T[];
  value: unknown;
}

interface TableRowView<T> {
  cells: TableCellView<T>[];
  expanded: boolean;
  expansionId: string;
  expansionLabel: string;
  expansionTemplateContext: TableRowExpansionContext<T>;
  group: TableRowGroupView<T> | null;
  key: string | number;
  keyValue: string;
  row: T;
  selected: boolean;
  selectionLabel: string;
}

const DEFAULT_CONFIG: TableConfig = {
  paginator: true,
  rows: 10,
  rowsPerPageOptions: [5, 10, 25, 50],
  showCurrentPageReport: true,
  selectionMode: null,
  globalFilter: true,
  globalFilterMatchMode: 'contains',
  columnFilters: false,
  filterMatchModeSelector: false,
  exportable: false,
  stripedRows: true,
  gridLines: false,
  scrollable: true,
  scrollHeight: '400px',
  virtualScroll: false,
  virtualScrollItemSize: 46,
  loading: false,
  emptyMessage: 'No records found',
  searchPlaceholder: 'Search records',
  dataKey: 'id',
  lazy: false,
  resizableColumns: false,
  reorderableColumns: false,
  columnToggle: false,
  rowExpansion: false,
  rowExpansionMode: 'multiple',
  rowGroup: false,
  rowGroupField: '',
  responsiveLayout: 'scroll'
};

const TABLE_SKELETON_ROW_COUNT = 5;

const FILTER_MATCH_MODE_LABELS: Record<TableFilterMatchMode, string> = {
  contains: 'Contains',
  startsWith: 'Starts with',
  endsWith: 'Ends with',
  equals: 'Equals',
  notEquals: 'Not equals',
  lt: 'Less than',
  lte: 'Less or equal',
  gt: 'Greater than',
  gte: 'Greater or equal'
};

const TEXT_FILTER_MATCH_MODES: TableFilterMatchMode[] = ['contains', 'startsWith', 'endsWith', 'equals', 'notEquals'];
const EXACT_FILTER_MATCH_MODES: TableFilterMatchMode[] = ['contains', 'equals', 'notEquals'];
const RANGE_FILTER_MATCH_MODES: TableFilterMatchMode[] = ['equals', 'notEquals', 'lt', 'lte', 'gt', 'gte'];
const DEFAULT_ROW_ACTIONS: TableRowAction[] = [
  { id: 'view', label: 'View' },
  { id: 'edit', label: 'Edit' },
  { id: 'delete', label: 'Delete', severity: 'danger' }
];

@Component({
  selector: 'ui-table',
  standalone: true,
  imports: [
    NgTemplateOutlet,
    DragDropModule,
    MatButtonModule,
    MatCheckboxModule,
    UiIconComponent
  ],
  templateUrl: './ui-table.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-table.component.scss'
})
export class UiTableComponent<T = Record<string, unknown>> {
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly pointerDragListeners = inject(UiPointerDragListeners);
  private readonly scrollViewport = viewChild<ElementRef<HTMLDivElement>>('scrollViewport');
  private readonly columnMoveButtons = viewChildren<ElementRef<HTMLButtonElement>>('columnMoveButton');
  protected readonly minColumnWidth = 96;
  protected readonly selectionColumnWidth = 52;
  protected readonly expansionColumnWidth = 52;
  private columnResizeState: { field: string; startX: number; startWidth: number } | null = null;
  private releaseColumnResizeListeners?: () => void;

  tableId = input<string>(createUiId('ui-table'));
  data = input<T[]>([]);
  columns = input<TableColumn[]>([]);
  totalRecords = input<number>(0);
  caption = input<string>('Data table');
  config = input<TableConfig>({});
  rowActions = input<TableRowAction<T>[]>(DEFAULT_ROW_ACTIONS as TableRowAction<T>[]);
  statePresets = input<TableStatePreset[]>([]);
  rowGroupTemplate = input<TemplateRef<TableRowGroupContext<T>> | null>(null);
  rowExpansionTemplate = input<TemplateRef<TableRowExpansionContext<T>> | null>(null);

  selection = model<T | T[] | null>(null);
  activeStatePresetId = model<string>('');

  lazyLoad = output<TableLazyLoadEvent>();
  rowSelect = output<T>();
  rowUnselect = output<T>();
  selectionStateChange = output<TableSelectionChangeEvent<T>>();
  sort = output<{ field: string; order: 'asc' | 'desc' | null }>();
  page = output<{ first: number; rows: number; page: number }>();
  filter = output<TableFilterEvent>();
  actionClick = output<TableRowActionEvent<T>>();
  export = output<void>();
  columnResize = output<TableColumnResizeEvent>();
  columnReorder = output<TableColumnReorderEvent>();
  columnVisibilityChange = output<TableColumnVisibilityChangeEvent>();
  statePresetApply = output<TableStatePreset>();
  rowExpand = output<TableRowExpansionEvent<T>>();
  rowCollapse = output<TableRowExpansionEvent<T>>();

  globalFilterValue = signal('');
  columnFilterValues = signal<Record<string, string>>({});
  columnFilterMatchModes = signal<Record<string, TableFilterMatchMode>>({});
  columnOrder = signal<string[]>([]);
  columnVisibilityOverrides = signal<Record<string, boolean>>({});
  columnWidths = model<TableColumnWidthState>({});
  activeResizeField = signal<string | null>(null);
  pageIndex = signal(0);
  pageSize = signal<number | null>(null);
  sortField = signal<string | null>(null);
  sortOrder = signal<'asc' | 'desc' | null>(null);
  virtualStartIndex = signal(0);
  virtualWindowSize = signal(20);
  expandedRowKeys = signal<string[]>([]);

  mergedConfig = computed<TableConfig>(() => ({ ...DEFAULT_CONFIG, ...this.config() }));
  globalSearchId = computed(() => `${this.tableId()}-global-search`);
  tableStatusId = computed(() => `${this.tableId()}-status`);

  orderedColumns = computed(() => {
    const columns = this.columns();
    const order = this.columnOrder();

    if (!this.mergedConfig().reorderableColumns || order.length === 0) {
      return columns;
    }

    const columnMap = new Map(columns.map(column => [column.field, column]));
    const ordered = order
      .map(field => columnMap.get(field))
      .filter((column): column is TableColumn => column != null);
    const unordered = columns.filter(column => !order.includes(column.field));

    return [...ordered, ...unordered];
  });
  visibleColumns = computed(() => this.orderedColumns().filter(column => this.isColumnVisible(column)));
  filterFields = computed(() => this.visibleColumns().map(c => c.field));
  hasColumnFilters = computed(() => !!this.mergedConfig().columnFilters && this.visibleColumns().some(column => column.filterable));
  activeColumnFilterCount = computed(() => Object.values(this.columnFilterValues()).filter(value => value.trim()).length);
  protected readonly activeFilterChips = computed<TableActiveFilterChipView[]>(() => {
    const chips: TableActiveFilterChipView[] = [];
    const globalFilter = this.globalFilterValue().trim();
    if (globalFilter) {
      chips.push({
        field: null,
        id: 'global',
        label: 'Search',
        removeLabel: `Remove search filter ${globalFilter}`,
        value: globalFilter
      });
    }

    const columns = new Map(this.visibleColumns().map(column => [column.field, column]));
    const matchModes = this.columnFilterMatchModes();
    Object.entries(this.columnFilterValues()).forEach(([field, rawValue]) => {
      const value = rawValue.trim();
      const column = columns.get(field);
      if (!value || !column) {
        return;
      }

      const mode = this.resolveColumnFilterMatchMode(column, matchModes);
      chips.push({
        field,
        id: `column-${this.toIdPart(field)}`,
        label: `${column.header} ${FILTER_MATCH_MODE_LABELS[mode].toLowerCase()}`,
        removeLabel: `Remove ${column.header} filter ${value}`,
        value
      });
    });
    return chips;
  });
  filteredData = computed(() => {
    const globalFilter = this.globalFilterValue().trim();
    const globalMode = this.mergedConfig().globalFilterMatchMode ?? 'contains';
    const visibleColumns = this.visibleColumns();
    const matchModes = this.columnFilterMatchModes();
    const columnFilters = Object.entries(this.columnFilterValues())
      .map(([field, value]) => {
        const column = visibleColumns.find(item => item.field === field);
        return column ? { field, value: value.trim(), mode: this.resolveColumnFilterMatchMode(column, matchModes) } : null;
      })
      .filter((filter): filter is { field: string; mode: TableFilterMatchMode; value: string } => filter != null)
      .filter(filter => filter.value);

    return this.data().filter(row => {
      const matchesGlobal = !globalFilter || this.filterFields().some(field => (
        this.matchesFilterValue(this.cellValue(row, field), globalFilter, globalMode)
      ));
      const matchesColumns = columnFilters.every(filter => (
        this.matchesFilterValue(this.cellValue(row, filter.field), filter.value, filter.mode)
      ));

      return matchesGlobal && matchesColumns;
    });
  });
  sortedData = computed(() => {
    const field = this.sortField();
    const order = this.sortOrder();
    const data = [...this.filteredData()];

    if (!field || !order || this.mergedConfig().lazy) {
      return data;
    }

    return data.sort((first, second) => this.compareValues(this.cellValue(first, field), this.cellValue(second, field), order));
  });
  effectivePageSize = computed(() => this.pageSize() ?? this.mergedConfig().rows ?? DEFAULT_CONFIG.rows ?? 10);
  totalFilteredRecords = computed(() => this.mergedConfig().lazy ? this.totalRecords() : this.sortedData().length);
  totalPages = computed(() => Math.max(1, Math.ceil(this.totalFilteredRecords() / this.effectivePageSize())));
  firstRecord = computed(() => {
    if (this.totalFilteredRecords() === 0) {
      return 0;
    }
    if (this.mergedConfig().paginator) {
      return this.pageIndex() * this.effectivePageSize() + 1;
    }
    return this.mergedConfig().virtualScroll ? this.effectiveVirtualStartIndex() + 1 : 1;
  });
  lastRecord = computed(() => {
    if (this.totalFilteredRecords() === 0) {
      return 0;
    }
    if (this.mergedConfig().paginator) {
      return Math.min((this.pageIndex() + 1) * this.effectivePageSize(), this.totalFilteredRecords());
    }
    return this.mergedConfig().virtualScroll
      ? Math.min(this.effectiveVirtualStartIndex() + this.visibleData().length, this.totalFilteredRecords())
      : this.totalFilteredRecords();
  });
  pageData = computed(() => {
    if (!this.mergedConfig().paginator || this.mergedConfig().lazy) {
      return this.sortedData();
    }

    const start = this.pageIndex() * this.effectivePageSize();
    return this.sortedData().slice(start, start + this.effectivePageSize());
  });
  virtualItemSize = computed(() => Math.max(32, this.mergedConfig().virtualScrollItemSize ?? DEFAULT_CONFIG.virtualScrollItemSize ?? 46));
  effectiveVirtualStartIndex = computed(() => {
    const dataLength = this.pageData().length;
    const maxStart = Math.max(0, dataLength - 1);
    return this.mergedConfig().virtualScroll ? Math.min(this.virtualStartIndex(), maxStart) : 0;
  });
  visibleData = computed(() => {
    const data = this.pageData();
    if (!this.mergedConfig().virtualScroll) {
      return data;
    }

    const start = this.effectiveVirtualStartIndex();
    return data.slice(start, Math.min(data.length, start + this.virtualWindowSize()));
  });
  virtualTopSpacer = computed(() => this.mergedConfig().virtualScroll ? this.effectiveVirtualStartIndex() * this.virtualItemSize() : 0);
  virtualBottomSpacer = computed(() => {
    if (!this.mergedConfig().virtualScroll) {
      return 0;
    }

    const rendered = this.visibleData().length;
    const remaining = Math.max(0, this.pageData().length - this.effectiveVirtualStartIndex() - rendered);
    return remaining * this.virtualItemSize();
  });
  canGoPrevious = computed(() => this.pageIndex() > 0);
  canGoNext = computed(() => this.pageIndex() + 1 < this.totalPages());
  tableSummary = computed(() => {
    const sortedColumn = this.visibleColumns().find(column => column.field === this.sortField());
    const sortText = sortedColumn && this.sortOrder()
      ? ` Sorted by ${sortedColumn.header} ${this.sortOrder() === 'asc' ? 'ascending' : 'descending'}.`
      : '';
    return `${this.totalFilteredRecords()} records. Showing ${this.firstRecord()} to ${this.lastRecord()}.${sortText}`;
  });
  protected readonly hasRowExpansion = computed(() => !!this.mergedConfig().rowExpansion);
  protected readonly rowGroupField = computed(() => this.mergedConfig().rowGroupField?.trim() ?? '');
  protected readonly hasRowGroups = computed(() => !!this.mergedConfig().rowGroup && !!this.rowGroupField());
  tableColspan = computed(() => (
    this.visibleColumns().length +
    (this.mergedConfig().selectionMode ? 1 : 0) +
    (this.hasRowExpansion() ? 1 : 0)
  ));
  protected readonly skeletonRowViews = Array.from({ length: TABLE_SKELETON_ROW_COUNT }, (_, index) => ({ id: `skeleton-${index}` }));
  protected readonly hasFrozenColumns = computed(() => this.visibleColumns().some(column => column.frozen));
  protected readonly selectionColumnLeft = computed(() => this.hasFrozenColumns() ? this.hasRowExpansion() ? this.expansionColumnWidth : 0 : null);
  allVisibleSelected = computed(() => {
    const rows = this.visibleData();
    return this.mergedConfig().selectionMode === 'multiple' && rows.length > 0 && rows.every(row => this.isSelected(row));
  });
  someVisibleSelected = computed(() => {
    const rows = this.visibleData();
    return this.mergedConfig().selectionMode === 'multiple' && rows.some(row => this.isSelected(row));
  });
  pageSizeOptions = computed(() => {
    const configured = this.mergedConfig().rowsPerPageOptions ?? DEFAULT_CONFIG.rowsPerPageOptions ?? [];
    const size = this.effectivePageSize();
    return configured.includes(size) ? configured : [size, ...configured].sort((a, b) => a - b);
  });
  protected readonly columnToggleViews = computed<TableColumnToggleView[]>(() => {
    const visibleCount = this.visibleColumns().length;
    return this.orderedColumns()
      .filter(column => column.toggleable !== false)
      .map(column => {
        const checked = this.isColumnVisible(column);
        return {
          column,
          checked,
          disabled: checked && visibleCount <= 1,
          label: column.header
        };
      });
  });
  protected readonly statePresetViews = computed<TableStatePresetView[]>(() => (
    this.statePresets()
      .filter(preset => preset.id.trim() && preset.label.trim())
      .map(preset => ({
        description: preset.description?.trim() || preset.label,
        id: preset.id,
        label: preset.label
      }))
  ));
  protected readonly columnViews = computed<TableColumnView[]>(() => {
    const widths = this.columnWidths();
    const filters = this.columnFilterValues();
    const filterMatchModes = this.columnFilterMatchModes();
    const sortField = this.sortField();
    const sortOrder = this.sortOrder();
    let frozenLeft = 0;
    if (this.hasFrozenColumns()) {
      frozenLeft += this.hasRowExpansion() ? this.expansionColumnWidth : 0;
      frozenLeft += this.mergedConfig().selectionMode ? this.selectionColumnWidth : 0;
    }

    return this.visibleColumns().map(column => {
      const width = this.resolveColumnWidth(column, widths);
      const frozen = !!column.frozen;
      const frozenLeftValue = frozen ? `${frozenLeft}px` : null;
      const resizeValue = widths[column.field] ?? this.widthToPixels(column.width) ?? this.minColumnWidth;
      const isSortedColumn = sortField === column.field && sortOrder != null;
      const sortAriaSort: TableColumnView['sortAriaSort'] = isSortedColumn ? sortOrder === 'asc' ? 'ascending' : 'descending' : 'none';
      const sortLabel = !isSortedColumn
        ? `Sort ${column.header} ascending`
        : sortOrder === 'asc'
          ? `Sort ${column.header} descending`
          : `Clear ${column.header} sort`;
      const sortIcon = !isSortedColumn ? 'sort-alt' : sortOrder === 'asc' ? 'sort-up' : 'sort-down';

      const view: TableColumnView = {
        column,
        align: column.align || 'left',
        dragLabel: `Drag ${column.header} column to reorder`,
        filterId: `${this.tableId()}-${column.field}-filter`,
        filterMatchMode: this.resolveColumnFilterMatchMode(column, filterMatchModes),
        filterMatchModeOptions: this.filterMatchModeOptionsFor(column),
        filterValue: filters[column.field] ?? '',
        frozen,
        frozenLeft: frozenLeftValue,
        moveLeftLabel: `Move ${column.header} column left`,
        moveRightLabel: `Move ${column.header} column right`,
        resizeLabel: `Resize ${column.header} column`,
        resizeValue,
        resizeValueText: `${column.header} column ${resizeValue} pixels`,
        sortAriaSort,
        sortIcon,
        sortLabel,
        width
      };

      if (frozen) {
        frozenLeft += this.columnWidthToPixels(column, widths);
      }

      return view;
    });
  });
  protected readonly lastDataColumnIndex = computed(() => Math.max(0, this.columnViews().length - 1));
  protected readonly rowViews = computed<TableRowView<T>[]>(() => {
    const columns = this.columnViews();
    const expandedKeys = new Set(this.expandedRowKeys());
    const rows = this.visibleData();
    const groupField = this.rowGroupField();
    const groupCounts = this.hasRowGroups() ? this.buildRowGroups(rows, groupField) : new Map<string, TableRowGroupView<T>>();
    let previousGroupKey = '';

    return rows.map((row, index) => {
      const key = this.rowKey(row, index);
      const keyValue = String(key);
      const keyIdPart = this.toIdPart(keyValue);
      const expanded = expandedKeys.has(keyValue);
      const selected = this.isSelected(row);
      const currentGroupKey = this.hasRowGroups() ? this.groupKey(this.cellValue(row, groupField)) : '';
      const group = currentGroupKey && currentGroupKey !== previousGroupKey ? groupCounts.get(currentGroupKey) ?? null : null;
      const cells = columns.map(columnView => {
        const value = this.cellValue(row, columnView.column.field);

        return {
          align: columnView.align,
          actions: columnView.column.type === 'actions' ? this.rowActionViews(row, key) : [],
          avatarAlt: String(this.cellValue(row, 'name') || 'Avatar'),
          booleanValue: !!value,
          column: columnView.column,
          templateContext: { $implicit: row, column: columnView.column },
          displayValue: this.formatCellValue(columnView.column, value),
          frozen: columnView.frozen,
          frozenLeft: columnView.frozenLeft,
          statusClass: `status-${this.getStatusSeverity(value)}`,
          value,
          width: columnView.width
        };
      });

      previousGroupKey = currentGroupKey || previousGroupKey;

      return {
        cells,
        expanded,
        expansionId: `${this.tableId()}-${keyIdPart}-expansion`,
        expansionLabel: expanded ? `Collapse row ${key}` : `Expand row ${key}`,
        expansionTemplateContext: { $implicit: row, row, key, expanded },
        group,
        key,
        keyValue,
        row,
        selected,
        selectionLabel: `Select row ${key}`
      };
    });
  });

  constructor() {
    this.destroyRef.onDestroy(() => this.removeColumnResizeListeners());
  }

  formatCurrency(value: unknown): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value ?? 0));
  }

  formatDate(value: unknown): string {
    const date = value instanceof Date ? value : new Date(String(value ?? ''));
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  getStatusSeverity(status: unknown): 'success' | 'secondary' | 'info' | 'warn' | 'danger' | 'contrast' {
    const map: Record<string, 'success' | 'secondary' | 'info' | 'warn' | 'danger' | 'contrast'> = {
      active: 'success', available: 'success', delivered: 'success',
      inactive: 'danger', 'out-of-stock': 'danger', cancelled: 'danger',
      pending: 'warn', processing: 'info', shipped: 'info', discontinued: 'secondary'
    };
    return map[String(status ?? '').toLowerCase()] || 'info';
  }

  onGlobalFilter(event: Event): void {
    const value = uiInputValue(event);
    this.markManualState();
    this.globalFilterValue.set(value);
    this.pageIndex.set(0);
    this.resetTableViewport();
    this.emitFilter();
    this.emitLazyLoad();
  }

  onColumnFilter(field: string, event: Event): void {
    const value = uiInputValue(event);
    this.markManualState();
    this.columnFilterValues.update(filters => {
      const next = { ...filters };
      if (value.trim()) {
        next[field] = value;
      } else {
        delete next[field];
      }
      return next;
    });
    this.pageIndex.set(0);
    this.resetTableViewport();
    this.emitFilter();
    this.emitLazyLoad();
  }

  onColumnFilterMatchMode(field: string, event: Event): void {
    const value = uiSelectValue(event);
    if (!this.isTableFilterMatchMode(value)) {
      return;
    }

    const column = this.visibleColumns().find(item => item.field === field);
    if (!column || !this.filterMatchModeOptionsFor(column).some(option => option.value === value)) {
      return;
    }

    this.markManualState();
    this.columnFilterMatchModes.update(modes => ({ ...modes, [field]: value }));
    this.pageIndex.set(0);
    this.resetTableViewport();
    this.emitFilter();
    this.emitLazyLoad();
  }

  clearFilters(): void {
    this.markManualState();
    this.globalFilterValue.set('');
    this.columnFilterValues.set({});
    this.pageIndex.set(0);
    this.resetTableViewport();
    this.emitFilter();
    this.emitLazyLoad();
  }

  removeFilterChip(chip: TableActiveFilterChipView): void {
    if (this.mergedConfig().loading) {
      return;
    }

    const field = chip.field;
    this.markManualState();
    if (field == null) {
      this.globalFilterValue.set('');
    } else {
      this.columnFilterValues.update(filters => {
        if (!(field in filters)) {
          return filters;
        }

        const next = { ...filters };
        delete next[field];
        return next;
      });
    }

    this.pageIndex.set(0);
    this.resetTableViewport();
    this.emitFilter();
    this.emitLazyLoad();
  }

  exportData(): void {
    this.export.emit();
  }

  onStatePresetChange(event: Event): void {
    const id = uiSelectValue(event);
    this.applyStatePreset(id);
  }

  toggleColumnVisibility(column: TableColumn, event: Event): void {
    if (!this.mergedConfig().columnToggle || this.mergedConfig().loading || column.toggleable === false) {
      return;
    }

    const checked = uiCheckboxChecked(event);
    const visibleColumns = this.visibleColumns();
    const wasVisible = visibleColumns.some(item => item.field === column.field);

    if (checked === wasVisible || (!checked && visibleColumns.length <= 1)) {
      return;
    }

    this.markManualState();
    this.columnVisibilityOverrides.update(overrides => ({ ...overrides, [column.field]: checked }));

    if (!checked) {
      if (this.sortField() === column.field) {
        this.sortField.set(null);
        this.sortOrder.set(null);
      }
      this.columnFilterValues.update(filters => {
        if (!(column.field in filters)) {
          return filters;
        }

        const next = { ...filters };
        delete next[column.field];
        return next;
      });
      this.columnFilterMatchModes.update(modes => {
        if (!(column.field in modes)) {
          return modes;
        }

        const next = { ...modes };
        delete next[column.field];
        return next;
      });
    }

    this.pageIndex.set(0);
    this.resetTableViewport();
    this.emitFilter();
    this.emitColumnVisibility();
    this.emitLazyLoad();
  }

  onSortColumn(column: TableColumn): void {
    if (!column.sortable) {
      return;
    }

    const isSameColumn = this.sortField() === column.field;
    const nextOrder = !isSameColumn || this.sortOrder() == null ? 'asc' : this.sortOrder() === 'asc' ? 'desc' : null;
    this.markManualState();
    this.sortField.set(nextOrder ? column.field : null);
    this.sortOrder.set(nextOrder);
    this.pageIndex.set(0);
    this.resetTableViewport();
    this.sort.emit({ field: column.field, order: nextOrder });
    this.emitLazyLoad();
  }

  onPageSizeChange(event: Event): void {
    const rows = Number(uiSelectValue(event));
    this.markManualState();
    this.pageSize.set(rows);
    this.pageIndex.set(0);
    this.resetTableViewport();
    this.emitPage();
  }

  goToPreviousPage(): void {
    if (!this.canGoPrevious()) {
      return;
    }
    this.pageIndex.update(value => value - 1);
    this.resetTableViewport();
    this.emitPage();
  }

  goToFirstPage(): void {
    if (!this.canGoPrevious()) {
      return;
    }
    this.pageIndex.set(0);
    this.resetTableViewport();
    this.emitPage();
  }

  goToNextPage(): void {
    if (!this.canGoNext()) {
      return;
    }
    this.pageIndex.update(value => value + 1);
    this.resetTableViewport();
    this.emitPage();
  }

  goToLastPage(): void {
    if (!this.canGoNext()) {
      return;
    }
    this.pageIndex.set(this.totalPages() - 1);
    this.resetTableViewport();
    this.emitPage();
  }

  onTableScroll(event: Event): void {
    if (!this.mergedConfig().virtualScroll) {
      return;
    }

    const viewport = event.currentTarget instanceof HTMLElement ? event.currentTarget : null;
    if (!viewport) {
      return;
    }

    const itemSize = this.virtualItemSize();
    const nextStart = Math.max(0, Math.floor(viewport.scrollTop / itemSize));
    const nextWindow = Math.max(8, Math.ceil(viewport.clientHeight / itemSize) + 6);
    this.virtualStartIndex.set(nextStart);
    this.virtualWindowSize.set(nextWindow);
  }

  toggleRowExpansion(rowView: TableRowView<T>): void {
    if (!this.hasRowExpansion() || this.mergedConfig().loading) {
      return;
    }

    const expanded = rowView.expanded;
    if (expanded) {
      this.expandedRowKeys.update(keys => keys.filter(key => key !== rowView.keyValue));
      this.rowCollapse.emit({ expanded: false, key: rowView.key, row: rowView.row });
      return;
    }

    this.expandedRowKeys.update(keys => (
      this.mergedConfig().rowExpansionMode === 'single'
        ? [rowView.keyValue]
        : keys.includes(rowView.keyValue) ? keys : [...keys, rowView.keyValue]
    ));
    this.rowExpand.emit({ expanded: true, key: rowView.key, row: rowView.row });
  }

  rowKey(row: T, index: number): string | number {
    const key = this.mergedConfig().dataKey;
    const value = key ? this.cellValue(row, key) : null;
    return typeof value === 'string' || typeof value === 'number' ? value : index;
  }

  columnWidthValue(column: TableColumn, headerCell: HTMLTableCellElement): number {
    return Math.round(this.columnWidths()[column.field] ?? headerCell.getBoundingClientRect().width);
  }

  startColumnResize(event: PointerEvent, column: TableColumn, headerCell: HTMLTableCellElement): void {
    if (!this.mergedConfig().resizableColumns) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    this.markManualState();
    this.columnResizeState = {
      field: column.field,
      startX: event.clientX,
      startWidth: headerCell.getBoundingClientRect().width
    };
    this.activeResizeField.set(column.field);
    this.removeColumnResizeListeners();

    const onPointerMove = (moveEvent: PointerEvent) => this.onColumnPointerMove(moveEvent);
    const onPointerUp = (upEvent: PointerEvent) => this.endColumnResize(upEvent);
    this.releaseColumnResizeListeners = this.pointerDragListeners.bind({
      move: onPointerMove,
      up: onPointerUp
    });
  }

  onColumnResizeKeydown(event: KeyboardEvent, column: TableColumn, headerCell: HTMLTableCellElement): void {
    if (!this.mergedConfig().resizableColumns) {
      return;
    }

    const step = event.shiftKey ? 48 : 12;
    const keyMap: Record<string, number> = {
      ArrowLeft: -step,
      ArrowRight: step,
      Home: this.minColumnWidth - this.columnWidthValue(column, headerCell)
    };
    const delta = keyMap[event.key];
    if (delta == null) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    this.markManualState();
    const nextWidth = this.applyColumnWidth(column.field, this.columnWidthValue(column, headerCell) + delta);
    this.columnResize.emit({ field: column.field, width: nextWidth, widths: this.columnWidths(), originalEvent: event });
  }

  moveColumn(column: TableColumn, direction: -1 | 1): void {
    if (!this.mergedConfig().reorderableColumns || this.mergedConfig().loading) {
      return;
    }

    const previousVisibleIndex = this.visibleColumns().findIndex(item => item.field === column.field);
    const moved = this.reorderColumnToVisibleIndex(column, previousVisibleIndex + direction);

    if (!moved) {
      return;
    }

    this.restoreColumnMoveFocus(column.field, direction);
  }

  dropColumn(event: CdkDragDrop<TableColumnView[], TableColumnView[], TableColumn>): void {
    if (!this.mergedConfig().reorderableColumns || this.mergedConfig().loading) {
      return;
    }

    this.reorderColumnToVisibleIndex(event.item.data, event.currentIndex);
  }

  onAction(action: TableRowActionView<T>, row: T): void {
    if (action.disabled) {
      return;
    }

    this.actionClick.emit({ action: action.id, actionConfig: action.action, row });
  }

  isSelected(row: T): boolean {
    const currentSelection = this.selection();
    return Array.isArray(currentSelection)
      ? currentSelection.some(item => this.isSameRow(item, row))
      : currentSelection != null && this.isSameRow(currentSelection, row);
  }

  toggleRow(row: T, checked: boolean): void {
    if (this.mergedConfig().selectionMode === 'multiple') {
      const currentSelection = Array.isArray(this.selection()) ? this.selection() as T[] : [];
      const isAlreadySelected = currentSelection.some(item => this.isSameRow(item, row));
      const nextSelection = checked
        ? isAlreadySelected ? currentSelection : [...currentSelection, row]
        : currentSelection.filter(item => !this.isSameRow(item, row));
      this.selection.set(nextSelection);
      checked ? this.rowSelect.emit(row) : this.rowUnselect.emit(row);
      this.emitSelectionStateChange(nextSelection, checked, 'row', row);
      return;
    }

    const nextSelection = checked ? row : null;
    this.selection.set(nextSelection);
    checked ? this.rowSelect.emit(row) : this.rowUnselect.emit(row);
    this.emitSelectionStateChange(nextSelection, checked, 'row', row);
  }

  toggleVisibleRows(checked: boolean): void {
    if (this.mergedConfig().selectionMode !== 'multiple') {
      return;
    }

    const visibleRows = this.visibleData();
    const currentSelection = Array.isArray(this.selection()) ? this.selection() as T[] : [];
    const changedRows = checked
      ? visibleRows.filter(row => !currentSelection.some(item => this.isSameRow(item, row)))
      : visibleRows.filter(row => currentSelection.some(item => this.isSameRow(item, row)));
    const nextSelection = checked
      ? [...currentSelection, ...changedRows]
      : currentSelection.filter(item => !visibleRows.some(row => this.isSameRow(item, row)));

    this.selection.set(nextSelection);
    changedRows.forEach(row => checked ? this.rowSelect.emit(row) : this.rowUnselect.emit(row));
    this.emitSelectionStateChange(nextSelection, checked, 'header');
  }

  cellValue(row: T, field: string): unknown {
    return (row as Record<string, unknown>)[field];
  }

  private buildRowGroups(rows: T[], field: string): Map<string, TableRowGroupView<T>> {
    const groups = new Map<string, TableRowGroupView<T>>();
    rows.forEach(row => {
      const value = this.cellValue(row, field);
      const key = this.groupKey(value);
      const current = groups.get(key);
      if (current) {
        current.count += 1;
        current.context.count = current.count;
        current.rows.push(row);
        return;
      }

      const rowsForGroup = [row];
      const label = this.groupLabel(value);
      groups.set(key, {
        count: 1,
        context: {
          $implicit: value,
          count: 1,
          field,
          label,
          rows: rowsForGroup,
          value
        },
        field,
        label,
        rows: rowsForGroup,
        value
      });
    });
    return groups;
  }

  private groupKey(value: unknown): string {
    return String(value ?? '').trim().toLowerCase() || '__empty__';
  }

  private groupLabel(value: unknown): string {
    return String(value ?? '').trim() || 'Unassigned';
  }

  private emitSelectionStateChange(
    selection: T | T[] | null,
    checked: boolean,
    source: TableSelectionChangeEvent<T>['source'],
    changedRow?: T
  ): void {
    const selectedRows = Array.isArray(selection) ? selection : selection ? [selection] : [];
    const event: TableSelectionChangeEvent<T> = {
      selection,
      selectedRows,
      selectedKeys: selectedRows.map(row => this.selectionKey(row)),
      checked,
      source
    };

    if (changedRow) {
      event.changedRow = changedRow;
      event.changedKey = this.selectionKey(changedRow);
    }

    this.selectionStateChange.emit(event);
  }

  private selectionKey(row: T): string | number {
    const dataIndex = this.data().findIndex(item => this.isSameRow(item, row));
    return this.rowKey(row, dataIndex >= 0 ? dataIndex : 0);
  }

  private applyStatePreset(id: string): void {
    const preset = this.statePresets().find(item => item.id === id);
    this.activeStatePresetId.set(id);

    if (!preset || this.mergedConfig().loading) {
      return;
    }

    const fields = new Set(this.columns().map(column => column.field));
    const sortableFields = new Set(this.columns().filter(column => column.sortable).map(column => column.field));
    const filters = this.filteredStringRecord(preset.filters, fields);
    const filterMatchModes = this.filteredMatchModeRecord(preset.filterMatchModes, fields);
    const sortField = preset.sortField && sortableFields.has(preset.sortField) ? preset.sortField : null;
    const sortOrder = sortField ? preset.sortOrder ?? null : null;
    const pageSize = Number(preset.pageSize);

    this.globalFilterValue.set(preset.globalFilter?.trim() ?? '');
    this.columnFilterValues.set(filters);
    this.columnFilterMatchModes.set(filterMatchModes);
    this.columnOrder.set((preset.columnOrder ?? []).filter(field => fields.has(field)));
    this.columnVisibilityOverrides.set(this.filteredBooleanRecord(preset.columnVisibility, fields));
    this.columnWidths.set(this.filteredWidthRecord(preset.columnWidths, fields));
    this.sortField.set(sortField);
    this.sortOrder.set(sortOrder);
    this.pageSize.set(Number.isFinite(pageSize) && pageSize > 0 ? Math.round(pageSize) : null);
    this.pageIndex.set(0);
    this.resetTableViewport();

    this.emitFilter();
    this.emitColumnVisibility();
    this.emitPage();
    if (sortField) {
      this.sort.emit({ field: sortField, order: sortOrder });
    }
    this.statePresetApply.emit(preset);
  }

  private markManualState(): void {
    if (this.activeStatePresetId()) {
      this.activeStatePresetId.set('');
    }
  }

  private filteredStringRecord(record: Record<string, string> | undefined, fields: Set<string>): Record<string, string> {
    return Object.entries(record ?? {}).reduce<Record<string, string>>((state, [field, value]) => {
      const trimmedValue = value.trim();
      if (fields.has(field) && trimmedValue) {
        state[field] = trimmedValue;
      }
      return state;
    }, {});
  }

  private filteredBooleanRecord(record: Record<string, boolean> | undefined, fields: Set<string>): Record<string, boolean> {
    return Object.entries(record ?? {}).reduce<Record<string, boolean>>((state, [field, value]) => {
      if (fields.has(field)) {
        state[field] = value;
      }
      return state;
    }, {});
  }

  private filteredWidthRecord(record: TableColumnWidthState | undefined, fields: Set<string>): TableColumnWidthState {
    return Object.entries(record ?? {}).reduce<TableColumnWidthState>((state, [field, value]) => {
      if (fields.has(field) && Number.isFinite(value)) {
        state[field] = Math.max(this.minColumnWidth, Math.round(value));
      }
      return state;
    }, {});
  }

  private filteredMatchModeRecord(
    record: Record<string, TableFilterMatchMode> | undefined,
    fields: Set<string>
  ): Record<string, TableFilterMatchMode> {
    return Object.entries(record ?? {}).reduce<Record<string, TableFilterMatchMode>>((state, [field, value]) => {
      if (fields.has(field) && this.isTableFilterMatchMode(value)) {
        state[field] = value;
      }
      return state;
    }, {});
  }

  private reorderColumnToVisibleIndex(column: TableColumn, targetVisibleIndex: number): boolean {
    const visibleColumns = this.visibleColumns();
    const previousVisibleIndex = visibleColumns.findIndex(item => item.field === column.field);

    if (
      previousVisibleIndex < 0 ||
      targetVisibleIndex < 0 ||
      targetVisibleIndex >= visibleColumns.length ||
      previousVisibleIndex === targetVisibleIndex
    ) {
      return false;
    }

    const nextVisibleColumns = [...visibleColumns];
    const [movedColumn] = nextVisibleColumns.splice(previousVisibleIndex, 1);
    nextVisibleColumns.splice(targetVisibleIndex, 0, movedColumn);

    let visibleIndex = 0;
    const columns = this.orderedColumns();
    const nextColumns = columns.map(item => (
      this.isColumnVisible(item) ? nextVisibleColumns[visibleIndex++] : item
    ));
    const order = nextColumns.map(item => item.field);
    const previousIndex = columns.findIndex(item => item.field === column.field);
    const currentIndex = nextColumns.findIndex(item => item.field === column.field);

    this.markManualState();
    this.columnOrder.set(order);
    this.columnReorder.emit({
      columns: nextColumns,
      order,
      movedField: column.field,
      previousIndex,
      currentIndex
    });
    return true;
  }

  private rowActionViews(row: T, key: string | number): TableRowActionView<T>[] {
    return this.rowActions()
      .filter(action => action.id.trim() && action.label.trim())
      .filter(action => !this.resolveRowActionFlag(action.hidden, row))
      .map(action => ({
        action,
        ariaLabel: `${action.label} row ${key}`,
        disabled: this.resolveRowActionFlag(action.disabled, row),
        icon: action.icon?.trim() || null,
        id: action.id,
        label: action.label,
        severity: action.severity ?? 'secondary'
      }));
  }

  private resolveRowActionFlag(value: TableRowAction<T>['disabled'] | TableRowAction<T>['hidden'], row: T): boolean {
    return typeof value === 'function' ? value(row) : !!value;
  }

  private isSameRow(first: T, second: T): boolean {
    return this.rowIdentity(first) === this.rowIdentity(second);
  }

  private rowIdentity(row: T): unknown {
    const key = this.mergedConfig().dataKey;
    const value = key ? this.cellValue(row, key) : null;
    return value ?? row;
  }

  private filterMatchModeOptionsFor(column: TableColumn): TableFilterMatchModeOption[] {
    const modes = column.filterMatchModes?.length ? column.filterMatchModes : this.defaultFilterMatchModesFor(column);
    return modes.filter(mode => this.isTableFilterMatchMode(mode)).map(mode => ({
      label: FILTER_MATCH_MODE_LABELS[mode],
      value: mode
    }));
  }

  private defaultFilterMatchModesFor(column: TableColumn): TableFilterMatchMode[] {
    if (column.type === 'number' || column.type === 'currency' || column.type === 'date') {
      return RANGE_FILTER_MATCH_MODES;
    }
    if (column.type === 'status' || column.type === 'boolean') {
      return EXACT_FILTER_MATCH_MODES;
    }
    return TEXT_FILTER_MATCH_MODES;
  }

  private resolveColumnFilterMatchMode(column: TableColumn, overrides: Record<string, TableFilterMatchMode>): TableFilterMatchMode {
    const options = this.filterMatchModeOptionsFor(column);
    const defaultMode = options[0]?.value ?? 'contains';
    const mode = overrides[column.field] ?? column.filterMatchMode ?? defaultMode;
    return options.some(option => option.value === mode) ? mode : defaultMode;
  }

  private matchesFilterValue(value: unknown, filter: string, mode: TableFilterMatchMode): boolean {
    const needle = filter.trim().toLowerCase();
    if (!needle) {
      return true;
    }

    const text = String(value ?? '').toLowerCase();
    switch (mode) {
      case 'startsWith':
        return text.startsWith(needle);
      case 'endsWith':
        return text.endsWith(needle);
      case 'equals':
        return text === needle;
      case 'notEquals':
        return text !== needle;
      case 'lt':
      case 'lte':
      case 'gt':
      case 'gte':
        return this.matchesRangeFilter(value, filter, mode);
      default:
        return text.includes(needle);
    }
  }

  private matchesRangeFilter(value: unknown, filter: string, mode: Extract<TableFilterMatchMode, 'lt' | 'lte' | 'gt' | 'gte'>): boolean {
    const cellValue = this.toFilterNumber(value);
    const filterValue = this.toFilterNumber(filter);
    if (cellValue == null || filterValue == null) {
      return false;
    }

    switch (mode) {
      case 'lt':
        return cellValue < filterValue;
      case 'lte':
        return cellValue <= filterValue;
      case 'gt':
        return cellValue > filterValue;
      case 'gte':
        return cellValue >= filterValue;
    }
  }

  private toFilterNumber(value: unknown): number | null {
    if (value instanceof Date) {
      return value.getTime();
    }

    const numericValue = typeof value === 'number'
      ? value
      : Number(String(value ?? '').replace(/[$,\s]/g, ''));
    if (Number.isFinite(numericValue)) {
      return numericValue;
    }

    const dateValue = Date.parse(String(value ?? ''));
    return Number.isFinite(dateValue) ? dateValue : null;
  }

  private isTableFilterMatchMode(value: unknown): value is TableFilterMatchMode {
    return typeof value === 'string' && value in FILTER_MATCH_MODE_LABELS;
  }

  private effectiveColumnFilterMatchModes(): Record<string, TableFilterMatchMode> {
    const overrides = this.columnFilterMatchModes();
    return this.visibleColumns()
      .filter(column => column.filterable)
      .reduce<Record<string, TableFilterMatchMode>>((modes, column) => {
        modes[column.field] = this.resolveColumnFilterMatchMode(column, overrides);
        return modes;
      }, {});
  }

  private compareValues(first: unknown, second: unknown, order: 'asc' | 'desc'): number {
    if (first == null && second == null) return 0;
    if (first == null) return order === 'asc' ? -1 : 1;
    if (second == null) return order === 'asc' ? 1 : -1;

    const result = typeof first === 'number' && typeof second === 'number'
      ? first - second
      : String(first).localeCompare(String(second), undefined, { numeric: true, sensitivity: 'base' });

    return order === 'asc' ? result : -result;
  }

  private emitPage(): void {
    const rows = this.effectivePageSize();
    const first = this.pageIndex() * rows;
    this.page.emit({ first, rows, page: this.pageIndex() });
    this.emitLazyLoad();
  }

  private emitFilter(): void {
    this.filter.emit({
      globalFilter: this.globalFilterValue(),
      filters: this.columnFilterValues(),
      globalFilterMatchMode: this.mergedConfig().globalFilterMatchMode ?? 'contains',
      filterMatchModes: this.effectiveColumnFilterMatchModes()
    });
  }

  private emitColumnVisibility(): void {
    const visibleColumns = this.visibleColumns();
    const visibleFields = visibleColumns.map(column => column.field);
    const hiddenFields = this.orderedColumns()
      .filter(column => !visibleFields.includes(column.field))
      .map(column => column.field);

    this.columnVisibilityChange.emit({
      columns: visibleColumns,
      visibleFields,
      hiddenFields
    });
  }

  private emitLazyLoad(): void {
    if (!this.mergedConfig().lazy) {
      return;
    }

    this.lazyLoad.emit({
      first: this.pageIndex() * this.effectivePageSize(),
      rows: this.effectivePageSize(),
      sortField: this.sortField(),
      sortOrder: this.sortOrder(),
      globalFilter: this.globalFilterValue(),
      filters: this.columnFilterValues(),
      globalFilterMatchMode: this.mergedConfig().globalFilterMatchMode ?? 'contains',
      filterMatchModes: this.effectiveColumnFilterMatchModes()
    });
  }

  private onColumnPointerMove(event: PointerEvent): void {
    if (!this.columnResizeState) {
      return;
    }

    const nextWidth = this.applyColumnWidth(
      this.columnResizeState.field,
      this.columnResizeState.startWidth + event.clientX - this.columnResizeState.startX
    );
    this.columnResize.emit({ field: this.columnResizeState.field, width: nextWidth, widths: this.columnWidths(), originalEvent: event });
  }

  private endColumnResize(event: PointerEvent): void {
    if (this.columnResizeState) {
      const width = this.columnWidths()[this.columnResizeState.field] ?? this.columnResizeState.startWidth;
      this.columnResize.emit({ field: this.columnResizeState.field, width, widths: this.columnWidths(), originalEvent: event });
    }

    this.columnResizeState = null;
    this.activeResizeField.set(null);
    this.removeColumnResizeListeners();
  }

  private applyColumnWidth(field: string, width: number): number {
    const nextWidth = Math.max(this.minColumnWidth, Math.round(width));
    this.columnWidths.update(widths => ({ ...widths, [field]: nextWidth }));
    return nextWidth;
  }

  private formatCellValue(column: TableColumn, value: unknown): string {
    switch (column.type) {
      case 'currency':
        return this.formatCurrency(value);
      case 'date':
        return this.formatDate(value);
      default:
        return String(value ?? '');
    }
  }

  private resolveColumnWidth(column: TableColumn, widths: Record<string, number>): string | null {
    const width = widths[column.field];
    if (width) {
      return `${width}px`;
    }
    if (column.frozen) {
      return `${this.columnWidthToPixels(column, widths)}px`;
    }
    return column.width ?? null;
  }

  private widthToPixels(width: string | undefined): number | null {
    const normalized = width?.trim();
    if (!normalized) {
      return null;
    }

    if (normalized.endsWith('px')) {
      const value = Number(normalized.slice(0, -2));
      return Number.isFinite(value) ? Math.round(value) : null;
    }

    if (normalized.endsWith('rem')) {
      const value = Number(normalized.slice(0, -3));
      return Number.isFinite(value) ? Math.round(value * 16) : null;
    }

    return null;
  }

  private columnWidthToPixels(column: TableColumn, widths: Record<string, number>): number {
    return widths[column.field] ?? this.widthToPixels(column.width) ?? this.minColumnWidth;
  }

  private isColumnVisible(column: TableColumn): boolean {
    return this.columnVisibilityOverrides()[column.field] ?? column.visible !== false;
  }

  private toIdPart(value: string): string {
    return value.trim().replace(/[^a-zA-Z0-9_-]+/g, '-');
  }

  private removeColumnResizeListeners(): void {
    this.releaseColumnResizeListeners?.();
    this.releaseColumnResizeListeners = undefined;
  }

  private resetTableViewport(): void {
    this.virtualStartIndex.set(0);
    const viewport = this.scrollViewport()?.nativeElement;
    if (viewport) {
      viewport.scrollTop = 0;
    }
  }

  private restoreColumnMoveFocus(field: string, direction: -1 | 1): void {
    afterNextRender(() => {
      const buttons = this.columnMoveButtons().map(button => button.nativeElement);
      const preferred = buttons.find(button => (
        button.dataset['columnField'] === field &&
        button.dataset['moveDirection'] === String(direction) &&
        !button.disabled
      ));
      const fallback = buttons.find(button => (
        button.dataset['columnField'] === field &&
        !button.disabled
      ));

      (preferred ?? fallback)?.focus();
    }, { injector: this.injector });
  }
}
