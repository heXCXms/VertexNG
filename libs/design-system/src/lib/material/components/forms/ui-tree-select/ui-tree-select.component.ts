import { UiIconComponent } from '../../data-display/ui-icon/ui-icon.component';
import { ChangeDetectionStrategy, Component, ElementRef, Injector, computed, inject, input, output, signal, viewChild } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { Field, FormField } from '@angular/forms/signals';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelect, MatSelectChange, MatSelectModule } from '@angular/material/select';
import { createUiId } from '@vertexng/design-system-types';
import { fieldErrorMessage, shouldShowErrors } from '../shared/signal-field-control';
import { UiMaterialSelectErrorStateDirective } from '../shared/material-select-error-state';
import { focusSelectFilterInput, handleSelectFilterKeydown } from '../shared/select-filter-focus';
import { uiInputValue } from '../../shared/dom-event-value';

export interface TreeNode {
  key?: string;
  label?: string;
  data?: unknown;
  icon?: string;
  children?: TreeNode[];
  selectable?: boolean;
  leaf?: boolean;
  disabled?: boolean;
  [key: string]: unknown;
}

export type TreeSelectSelectionMode = 'single' | 'multiple' | 'checkbox';
export type TreeSelectValue = TreeNode | TreeNode[] | null;

interface TreeSelectViewNode {
  node: TreeNode;
  depth: number;
  label: string;
  pathLabel: string;
  icon: string;
  disabled: boolean;
  trackId: string;
}

interface UiTreeSelectRenderView {
  clearButtonAriaLabel: string;
  control: Field<unknown>;
  display: 'comma' | 'chip';
  emptyMessage: string;
  errorId: string | null;
  errorMessage: string;
  filter: boolean;
  filterPlaceholder: string;
  filterValue: string;
  floatLabel: 'always' | 'auto';
  hasSelection: boolean;
  hasVisibleOptions: boolean;
  hint: string;
  hintId: string | null;
  id: string;
  isDisabled: boolean;
  isMultiple: boolean;
  label: string;
  nodes: TreeSelectViewNode[];
  panelClass: string | string[];
  placeholder: string;
  primarySelectedNode: TreeSelectViewNode | null;
  selectedNodes: TreeSelectViewNode[];
  selectedSummary: string;
  showClear: boolean;
  showErrors: boolean;
  styleClass: string;
}

@Component({
  selector: 'ui-tree-select',
  standalone: true,
  imports: [UiIconComponent, FormField, MatButtonModule, MatFormFieldModule, MatSelectModule, UiMaterialSelectErrorStateDirective],
  templateUrl: './ui-tree-select.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-tree-select.component.scss'
})
export class UiTreeSelectComponent {
  private readonly injector = inject(Injector);
  private readonly filterQuery = signal('');
  private readonly selectionSnapshot = signal<TreeNode[]>([]);
  private readonly fallbackInputId = createUiId('ui-tree-select');
  private readonly filterInput = viewChild<ElementRef<HTMLInputElement>>('filterInput');
  private readonly matSelect = viewChild<MatSelect>('selectControl');

  control = input.required<Field<unknown>>();
  options = input<TreeNode[]>([]);
  label = input<string>('');
  placeholder = input<string>('Select...');
  selectionMode = input<TreeSelectSelectionMode>('single');
  filter = input<boolean>(false);
  filterPlaceholder = input<string>('Search...');
  showClear = input<boolean>(false);
  display = input<'comma' | 'chip'>('comma');
  scrollHeight = input<string>('400px');
  disabled = input<boolean>(false);
  required = input<boolean>(false);
  floatLabel = input<boolean>(false);
  hint = input<string>('');
  inputId = input<string>('');
  styleClass = input<string>('');
  requiredMessage = input<string>('');
  emptyMessage = input<string>('No nodes available');
  panelClass = input<string | string[]>('ui-control-select-panel ui-control-select-panel--tree');

  onBlur = output<void>();
  onFocus = output<void>();
  selectionChange = output<TreeSelectValue>();
  nodeSelect = output<TreeSelectValue>();
  nodeUnselect = output<TreeSelectValue>();
  clear = output<void>();

  protected readonly field = computed(() => this.control()());
  protected readonly resolvedInputId = computed(() => this.inputId() || this.fallbackInputId);
  protected readonly isMultiple = computed(() => this.selectionMode() !== 'single');
  protected readonly viewNodes = computed(() => this.flattenNodes(this.options()));
  protected readonly filteredNodes = computed(() => {
    const query = this.filterQuery().trim().toLowerCase();
    if (!this.filter() || !query) {
      return this.viewNodes();
    }

    return this.viewNodes().filter(node => `${node.label} ${node.pathLabel}`.toLowerCase().includes(query));
  });
  protected readonly selectedNodes = computed(() => {
    const value = this.field().value();
    const selectedValues = Array.isArray(value) ? value : value == null ? [] : [value];

    return this.viewNodes().filter(node => selectedValues.includes(node.node));
  });
  protected readonly filterValue = computed(() => this.filterQuery());
  protected readonly hasSelection = computed(() => this.selectedNodes().length > 0);
  protected readonly hasVisibleOptions = computed(() => this.filteredNodes().length > 0);
  protected readonly primarySelectedNode = computed(() => this.selectedNodes()[0] ?? null);
  protected readonly selectedSummary = computed(() => {
    const selected = this.selectedNodes();
    if (!selected.length) {
      return '';
    }

    return selected.map(node => node.label).join(', ');
  });
  protected readonly isDisabled = computed(() => this.field().disabled() || this.disabled());
  protected readonly showErrors = computed(() => shouldShowErrors(this.field()));
  protected readonly errorMessage = computed(() => fieldErrorMessage(this.field(), {
    requiredMessage: this.requiredMessage()
  }));
  protected readonly hintId = computed(() => this.hint() ? `${this.resolvedInputId()}-hint` : null);
  protected readonly errorId = computed(() => this.showErrors() ? `${this.resolvedInputId()}-error` : null);
  protected readonly clearButtonAriaLabel = computed(() => this.label() ? `Clear ${this.label()}` : 'Clear selected tree nodes');
  protected readonly treeSelectView = computed<UiTreeSelectRenderView>(() => ({
    clearButtonAriaLabel: this.clearButtonAriaLabel(),
    control: this.control(),
    display: this.display(),
    emptyMessage: this.emptyMessage(),
    errorId: this.errorId(),
    errorMessage: this.errorMessage(),
    filter: this.filter(),
    filterPlaceholder: this.filterPlaceholder(),
    filterValue: this.filterValue(),
    floatLabel: this.label() || this.floatLabel() ? 'always' : 'auto',
    hasSelection: this.hasSelection(),
    hasVisibleOptions: this.hasVisibleOptions(),
    hint: this.hint(),
    hintId: this.hintId(),
    id: this.resolvedInputId(),
    isDisabled: this.isDisabled(),
    isMultiple: this.isMultiple(),
    label: this.label(),
    nodes: this.filteredNodes(),
    panelClass: this.panelClass(),
    placeholder: this.placeholder(),
    primarySelectedNode: this.primarySelectedNode(),
    selectedNodes: this.selectedNodes(),
    selectedSummary: this.selectedSummary(),
    showClear: this.showClear(),
    showErrors: this.showErrors(),
    styleClass: this.styleClass()
  }));

  handleOpenedChange(opened: boolean): void {
    if (opened) {
      this.onFocus.emit();
      if (this.isMultiple()) {
        this.selectionSnapshot.set(this.currentMultipleValue());
      }
      focusSelectFilterInput(() => this.filterInput(), this.filter(), this.injector);
      return;
    }

    this.filterQuery.set('');
  }

  handleFilterInput(event: Event): void {
    this.filterQuery.set(uiInputValue(event));
  }

  handleFilterKeydown(event: KeyboardEvent): void {
    handleSelectFilterKeydown(event, this.matSelect());
  }

  handleSelectionChange(event: MatSelectChange): void {
    const value = this.isMultiple()
      ? this.resolveMultipleSelection(event.value)
      : event.value as TreeSelectValue;

    if (this.isMultiple()) {
      this.field().value.set(value);
      this.field().markAsDirty();
      this.selectionSnapshot.set(Array.isArray(value) ? value : []);
    }

    this.selectionChange.emit(value);
    this.nodeSelect.emit(value);
  }

  handleBlur(): void {
    this.field().markAsTouched();
    this.onBlur.emit();
  }

  clearSelection(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    const value = this.isMultiple() ? [] : null;
    this.field().value.set(value);
    this.field().markAsDirty();
    if (this.isMultiple()) {
      this.selectionSnapshot.set([]);
    }
    this.selectionChange.emit(value);
    this.nodeUnselect.emit(value);
    this.clear.emit();
  }

  consumeClearClick(event: MouseEvent): void {
    event.preventDefault();
    event.stopPropagation();
  }

  private resolveMultipleSelection(value: unknown): TreeNode[] {
    const visibleNodes = this.filteredNodes().map(node => node.node);
    const visibleSelection = Array.isArray(value) ? value.filter(this.isTreeNode) : [];
    const hiddenSelection = this.selectionSnapshot().filter(
      selectedNode => !visibleNodes.some(visibleNode => visibleNode === selectedNode)
    );

    return this.uniqueNodes([...hiddenSelection, ...visibleSelection]);
  }

  private currentMultipleValue(): TreeNode[] {
    const value = this.field().value();
    return Array.isArray(value) ? value.filter(this.isTreeNode) : [];
  }

  private uniqueNodes(nodes: TreeNode[]): TreeNode[] {
    const nextNodes: TreeNode[] = [];

    for (const node of nodes) {
      if (!nextNodes.some(selectedNode => selectedNode === node)) {
        nextNodes.push(node);
      }
    }

    return nextNodes;
  }

  private isTreeNode(value: unknown): value is TreeNode {
    return value != null && typeof value === 'object';
  }

  private flattenNodes(nodes: TreeNode[], depth = 0, parentPath = ''): TreeSelectViewNode[] {
    return nodes.flatMap((node, index) => {
      const label = node.label ?? node.key ?? `Node ${index + 1}`;
      const pathLabel = parentPath ? `${parentPath} / ${label}` : label;
      const viewNode: TreeSelectViewNode = {
        node,
        depth,
        label,
        pathLabel,
        icon: node.icon ?? '',
        disabled: node.disabled === true || node.selectable === false,
        trackId: `${node.key ?? pathLabel}:${depth}:${index}`
      };

      return [
        viewNode,
        ...this.flattenNodes(node.children ?? [], depth + 1, pathLabel)
      ];
    });
  }
}
