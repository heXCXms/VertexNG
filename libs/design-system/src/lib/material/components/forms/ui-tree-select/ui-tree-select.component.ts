import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Field, FormField } from '@angular/forms/signals';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';
import { fieldErrorMessage, shouldShowErrors } from '../shared/signal-field-control';

export interface TreeNode {
  key?: string;
  label?: string;
  data?: any;
  icon?: string;
  children?: TreeNode[];
  selectable?: boolean;
  leaf?: boolean;
  [key: string]: any;
}

export type SelectionMode = 'single' | 'multiple' | 'checkbox';
@Component({
  selector: 'ui-tree-select',
  standalone: true,
  imports: [FormField, MatFormFieldModule, MatSelectModule],
  templateUrl: './ui-tree-select.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-tree-select.component.scss'
})
export class UiTreeSelectComponent {
  control = input.required<Field<any>>();
  options = input<TreeNode[]>([]);
  label = input<string>('');
  placeholder = input<string>('Select...');
  selectionMode = input<SelectionMode>('single');
  filter = input<boolean>(false);
  filterPlaceholder = input<string>('Search...');
  showClear = input<boolean>(false);
  display = input<'comma' | 'chip'>('comma');
  scrollHeight = input<string>('400px');
  disabled = input<boolean>(false);
  required = input<boolean>(false);
  floatLabel = input<boolean>(false);
  hint = input<string>('');
  inputId = input<string>(`ui-tree-select-${Math.random().toString(36).substring(7)}`);
  styleClass = input<string>('');
  requiredMessage = input<string>('');
  panelClass = input<string | string[]>('ui-control-select-panel ui-control-select-panel--tree');

  nodeSelect = output<any>();
  nodeUnselect = output<any>();

  protected readonly field = computed(() => this.control()());
  protected readonly flatOptions = computed(() => this.flattenNodes(this.options()));
  protected readonly isRequired = computed(() => this.field().required() || this.required());
  protected readonly isDisabled = computed(() => this.field().disabled() || this.disabled());
  protected readonly showErrors = computed(() => shouldShowErrors(this.field()));
  protected readonly errorMessage = computed(() => fieldErrorMessage(this.field(), {
    requiredMessage: this.requiredMessage()
  }));

  handleSelectionChange(event: MatSelectChange): void {
    this.nodeSelect.emit(event.value);
  }

  handleBlur(): void {
    this.field().markAsTouched();
  }

  private flattenNodes(nodes: TreeNode[], depth = 0): (TreeNode & { depth: number })[] {
    return nodes.flatMap(node => [
      { ...node, depth },
      ...this.flattenNodes(node.children ?? [], depth + 1)
    ]);
  }
}
