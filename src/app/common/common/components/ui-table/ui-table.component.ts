import { Component, input, output, model, computed, signal, TemplateRef, ContentChild, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TagModule } from 'primeng/tag';
import { TooltipModule } from 'primeng/tooltip';
import { SkeletonModule } from 'primeng/skeleton';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';

export interface TableColumn {
  field: string;
  header: string;
  sortable?: boolean;
  filterable?: boolean;
  type?: 'text' | 'number' | 'date' | 'currency' | 'boolean' | 'status' | 'avatar' | 'actions' | 'template';
  width?: string;
  align?: 'left' | 'center' | 'right';
  frozen?: boolean;
  template?: TemplateRef<any>;
}

export interface TableConfig {
  paginator?: boolean;
  rows?: number;
  rowsPerPageOptions?: number[];
  showCurrentPageReport?: boolean;
  selectionMode?: 'single' | 'multiple' | null;
  globalFilter?: boolean;
  exportable?: boolean;
  stripedRows?: boolean;
  gridLines?: boolean;
  scrollable?: boolean;
  scrollHeight?: string;
  virtualScroll?: boolean;
  virtualScrollItemSize?: number;
  loading?: boolean;
  emptyMessage?: string;
  dataKey?: string;
  lazy?: boolean;
  resizableColumns?: boolean;
  reorderableColumns?: boolean;
}

const DEFAULT_CONFIG: TableConfig = {
  paginator: true,
  rows: 10,
  rowsPerPageOptions: [5, 10, 25, 50],
  showCurrentPageReport: true,
  selectionMode: null,
  globalFilter: true,
  exportable: false,
  stripedRows: true,
  gridLines: false,
  scrollable: true,
  scrollHeight: '400px',
  virtualScroll: false,
  virtualScrollItemSize: 46,
  loading: false,
  emptyMessage: 'No records found',
  dataKey: 'id',
  lazy: false,
  resizableColumns: false,
  reorderableColumns: false
};

@Component({
  selector: 'ui-table',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    TagModule,
    TooltipModule,
    SkeletonModule,
    IconFieldModule,
    InputIconModule
  ],
  templateUrl: './ui-table.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-table.component.scss'
})
export class UiTableComponent<T = any> {
  data = input<T[]>([]);
  columns = input<TableColumn[]>([]);
  totalRecords = input<number>(0);
  config = input<TableConfig>({});

  selection = model<T | T[] | null>(null);

  lazyLoad = output<any>();
  rowSelect = output<T>();
  rowUnselect = output<T>();
  sort = output<any>();
  page = output<any>();
  actionClick = output<{ action: string; row: T }>();
  export = output<void>();

  globalFilterValue = signal('');

  mergedConfig = computed<TableConfig>(() => ({ ...DEFAULT_CONFIG, ...this.config() }));

  filterFields = computed(() => this.columns().map(c => c.field));

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
  }

  formatDate(value: Date | string): string {
    const date = value instanceof Date ? value : new Date(value);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  getStatusSeverity(status: string): 'success' | 'secondary' | 'info' | 'warn' | 'danger' | 'contrast' {
    const map: Record<string, 'success' | 'secondary' | 'info' | 'warn' | 'danger' | 'contrast'> = {
      active: 'success', available: 'success', delivered: 'success',
      inactive: 'danger', 'out-of-stock': 'danger', cancelled: 'danger',
      pending: 'warn', processing: 'info', shipped: 'info', discontinued: 'secondary'
    };
    return map[status?.toLowerCase()] || 'info';
  }

  onGlobalFilter(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.globalFilterValue.set(value);
  }

  clearFilters(): void {
    this.globalFilterValue.set('');
  }

  exportData(): void {
    this.export.emit();
  }

  onLazyLoadEvent(event: any): void {
    this.lazyLoad.emit(event);
  }

  onRowSelectEvent(event: any): void {
    this.rowSelect.emit(event.data);
  }

  onRowUnselectEvent(event: any): void {
    this.rowUnselect.emit(event.data);
  }

  onSortEvent(event: any): void {
    this.sort.emit(event);
  }

  onPageEvent(event: any): void {
    this.page.emit(event);
  }

  onAction(action: string, row: T): void {
    this.actionClick.emit({ action, row });
  }
}
