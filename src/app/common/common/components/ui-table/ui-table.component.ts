import { Component, input, output, model, computed, signal, TemplateRef, ContentChild } from '@angular/core';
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
  template: `
    <div class="ui-table-container">
      <!-- Toolbar -->
      @if (mergedConfig().globalFilter || mergedConfig().exportable) {
        <div class="ui-table-toolbar">
          <div class="toolbar-left">
            @if (mergedConfig().globalFilter) {
              <p-iconfield iconPosition="left">
                <p-inputicon styleClass="pi pi-search" />
                <input
                  pInputText
                  type="text"
                  [(ngModel)]="globalFilterValue"
                  (input)="onGlobalFilter($event)"
                  placeholder="Search..."
                  class="global-search"
                />
              </p-iconfield>
            }
          </div>
          <div class="toolbar-right">
            @if (globalFilterValue()) {
              <p-button
                icon="pi pi-filter-slash"
                label="Clear"
                severity="secondary"
                [text]="true"
                (onClick)="clearFilters()"
              />
            }
            @if (mergedConfig().exportable) {
              <p-button
                icon="pi pi-download"
                label="Export"
                severity="secondary"
                [outlined]="true"
                (onClick)="exportData()"
              />
            }
          </div>
        </div>
      }

      <!-- Table -->
      <p-table
        #dt
        [value]="data()"
        [columns]="columns()"
        [totalRecords]="totalRecords()"
        [paginator]="mergedConfig().paginator"
        [rows]="mergedConfig().rows"
        [rowsPerPageOptions]="mergedConfig().rowsPerPageOptions"
        [showCurrentPageReport]="mergedConfig().showCurrentPageReport"
        currentPageReportTemplate="Showing {first} to {last} of {totalRecords} entries"
        [selectionMode]="mergedConfig().selectionMode"
        [(selection)]="selection"
        [dataKey]="mergedConfig().dataKey"
        [stripedRows]="mergedConfig().stripedRows"
        [showGridlines]="mergedConfig().gridLines"
        [scrollable]="mergedConfig().scrollable"
        [scrollHeight]="mergedConfig().scrollHeight"
        [virtualScroll]="mergedConfig().virtualScroll"
        [virtualScrollItemSize]="mergedConfig().virtualScrollItemSize"
        [loading]="mergedConfig().loading"
        [lazy]="mergedConfig().lazy"
        [resizableColumns]="mergedConfig().resizableColumns"
        [reorderableColumns]="mergedConfig().reorderableColumns"
        [globalFilterFields]="filterFields()"
        styleClass="ui-table"
        (onLazyLoad)="onLazyLoadEvent($event)"
        (onRowSelect)="onRowSelectEvent($event)"
        (onRowUnselect)="onRowUnselectEvent($event)"
        (onSort)="onSortEvent($event)"
        (onPage)="onPageEvent($event)"
      >
        <!-- Header -->
        <ng-template pTemplate="header">
          <tr>
            @if (mergedConfig().selectionMode === 'multiple') {
              <th style="width: 4rem">
                <p-tableHeaderCheckbox />
              </th>
            }
            @for (col of columns(); track col.field) {
              <th
                [pSortableColumn]="col.sortable !== false ? col.field : undefined"
                [style.width]="col.width"
                [style.text-align]="col.align || 'left'"
              >
                {{ col.header }}
                @if (col.sortable !== false) {
                  <p-sortIcon [field]="col.field" />
                }
              </th>
            }
          </tr>
        </ng-template>

        <!-- Body -->
        <ng-template pTemplate="body" let-row let-rowIndex="rowIndex">
          <tr [pSelectableRow]="row" [pSelectableRowIndex]="rowIndex">
            @if (mergedConfig().selectionMode === 'multiple') {
              <td>
                <p-tableCheckbox [value]="row" />
              </td>
            }
            @for (col of columns(); track col.field) {
              <td [style.text-align]="col.align || 'left'">
                @switch (col.type) {
                  @case ('currency') {
                    {{ formatCurrency(row[col.field]) }}
                  }
                  @case ('date') {
                    {{ formatDate(row[col.field]) }}
                  }
                  @case ('boolean') {
                    <i class="pi" [class.pi-check]="row[col.field]" [class.pi-times]="!row[col.field]"
                       [style.color]="row[col.field] ? 'greenyellow' : 'red'"></i>
                  }
                  @case ('status') {
                    <p-tag [value]="row[col.field]" [severity]="getStatusSeverity(row[col.field])" />
                  }
                  @case ('avatar') {
                    <img [src]="row[col.field]" [alt]="row['name'] || 'Avatar'" class="avatar-img" />
                  }
                  @case ('actions') {
                    <div class="action-buttons">
                      <p-button icon="pi pi-eye" [rounded]="true" [text]="true" severity="info" pTooltip="View" (onClick)="onAction('view', row)" />
                      <p-button icon="pi pi-pencil" [rounded]="true" [text]="true" severity="success" pTooltip="Edit" (onClick)="onAction('edit', row)" />
                      <p-button icon="pi pi-trash" [rounded]="true" [text]="true" severity="danger" pTooltip="Delete" (onClick)="onAction('delete', row)" />
                    </div>
                  }
                  @case ('template') {
                    <ng-container *ngTemplateOutlet="col.template; context: { $implicit: row, column: col }" />
                  }
                  @default {
                    {{ row[col.field] }}
                  }
                }
              </td>
            }
          </tr>
        </ng-template>

        <!-- Empty -->
        <ng-template pTemplate="emptymessage">
          <tr>
            <td [attr.colspan]="columns().length + (mergedConfig().selectionMode === 'multiple' ? 1 : 0)">
              <div class="empty-message">
                <i class="pi pi-inbox"></i>
                <p>{{ mergedConfig().emptyMessage }}</p>
              </div>
            </td>
          </tr>
        </ng-template>

        <!-- Loading -->
        <ng-template pTemplate="loadingbody">
          @for (_ of [1,2,3,4,5]; track $index) {
            <tr>
              @if (mergedConfig().selectionMode === 'multiple') {
                <td><p-skeleton width="1.5rem" height="1.5rem" /></td>
              }
              @for (col of columns(); track col.field) {
                <td><p-skeleton [width]="col.width || '100%'" height="1.2rem" /></td>
              }
            </tr>
          }
        </ng-template>
      </p-table>
    </div>
  `,
  styles: [`
    .ui-table-container {
      width: 100%;

      .ui-table-toolbar {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1rem;
        background: white;
        border: 1px solid white;
        border-bottom: none;
        border-radius: 6px 6px 0 0;
        gap: 1rem;
        flex-wrap: wrap;

        .toolbar-left, .toolbar-right {
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }

        .global-search {
          min-width: 250px;
        }
      }

      .avatar-img {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        object-fit: cover;
      }

      .action-buttons {
        display: flex;
        gap: 0.25rem;
        justify-content: center;
      }

      .empty-message {
        display: flex;
        flex-direction: column;
        align-items: center;
        padding: 3rem;
        color: #64748b;

        i { font-size: 3rem; margin-bottom: 1rem; opacity: 0.5; }
        p { margin: 0; font-size: 1.1rem; }
      }
    }
  `]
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
