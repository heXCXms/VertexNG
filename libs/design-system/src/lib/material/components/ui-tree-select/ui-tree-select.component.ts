import { Component, input, output, model, computed, effect, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectChange, MatSelectModule } from '@angular/material/select';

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
export type FloatLabelVariant = 'in' | 'over' | 'on';

@Component({
  selector: 'ui-tree-select',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatFormFieldModule, MatSelectModule],
  templateUrl: './ui-tree-select.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-tree-select.component.scss'
})
export class UiTreeSelectComponent {
  protected internalControl = new FormControl<any>(null);

  control = input<FormControl | null>(null);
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
  floatLabelVariant = input<FloatLabelVariant>('in');
  hint = input<string>('');
  error = input<string>('');
  inputId = input<string>(`ui-tree-select-${Math.random().toString(36).substring(7)}`);
  styleClass = input<string>('');

  nodeSelect = output<any>();
  nodeUnselect = output<any>();

  value = model<any>(null);

  constructor() {
    effect(() => {
      const val = this.value();
      if (this.internalControl.value !== val && !this.control()) {
        this.internalControl.setValue(val, { emitEvent: false });
      }
    });

    effect(() => {
      const isDisabled = this.disabled();
      if (!this.control()) {
        isDisabled ? this.internalControl.disable({ emitEvent: false }) : this.internalControl.enable({ emitEvent: false });
      }
    });

    this.internalControl.valueChanges.subscribe(val => {
      if (!this.control()) {
        this.value.set(val);
      }
    });
  }

  activeControl = computed(() => this.control() ?? this.internalControl);

  hasError = computed(() => {
    if (this.error()) return true;
    const ctrl = this.activeControl();
    return ctrl.invalid && (ctrl.dirty || ctrl.touched);
  });

  errorMessage = computed(() => {
    if (this.error()) return this.error();
    const errors = this.activeControl().errors;
    if (!errors) return '';
    if (errors['required']) return 'This field is required';
    return 'Invalid selection';
  });

  flatOptions = computed(() => this.flattenNodes(this.options()));

  onNodeSelectEvent(event: MatSelectChange): void {
    this.nodeSelect.emit(event.value);
  }

  onNodeUnselectEvent(event: any): void {
    this.nodeUnselect.emit(event);
  }

  private flattenNodes(nodes: TreeNode[], depth = 0): (TreeNode & {depth: number})[] {
    return nodes.flatMap(node => [
      {...node, depth},
      ...this.flattenNodes(node.children ?? [], depth + 1)
    ]);
  }
}
