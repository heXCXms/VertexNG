import { Component, input, output, model, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule, FormsModule } from '@angular/forms';
import { TreeSelectModule } from 'primeng/treeselect';
import { FloatLabelModule } from 'primeng/floatlabel';
import {StyleClass} from 'primeng/styleclass';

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
  imports: [CommonModule, ReactiveFormsModule, FormsModule, TreeSelectModule, FloatLabelModule, StyleClass],
  template: `
    <div class="ui-tree-select-wrapper" [class.has-error]="hasError()">
      @if (floatLabel()) {
        <p-floatlabel [variant]="floatLabelVariant()">
          <ng-container *ngTemplateOutlet="treeSelectInput" />
          <label [for]="inputId()">{{ label() }}</label>
        </p-floatlabel>
      } @else {
        @if (label()) {
          <label [for]="inputId()" class="ui-label">
            {{ label() }}
            @if (required()) {
              <span class="required-mark">*</span>
            }
          </label>
        }
        <ng-container *ngTemplateOutlet="treeSelectInput" />
      }

      <ng-template #treeSelectInput>
        <p-treeSelect
          [formControl]="activeControl()"
          [options]="options()"
          [inputId]="inputId()"
          [placeholder]="placeholder()"
          [selectionMode]="selectionMode()"
          [filter]="filter()"
          [filterPlaceholder]="filterPlaceholder()"
          [showClear]="showClear()"
          [display]="display()"
          [scrollHeight]="scrollHeight()"
          [pStyleClass]="styleClass()"
          appendTo="body"
          (onNodeSelect)="onNodeSelectEvent($event)"
          (onNodeUnselect)="onNodeUnselectEvent($event)"
        />
      </ng-template>

      @if (hint() && !hasError()) {
        <small class="ui-hint">{{ hint() }}</small>
      }
      @if (hasError()) {
        <small class="ui-error">{{ errorMessage() }}</small>
      }
    </div>
  `,
  styles: [`
    .ui-tree-select-wrapper {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      width: 100%;

      .ui-label {
        font-weight: 500;
        color: #1e293b;
        .required-mark { color: red; margin-left: 2px; }
      }

      .ui-hint { color: #64748b; font-size: 0.875rem; }
      .ui-error { color: red; font-size: 0.875rem; }

      &.has-error {
        ::ng-deep .p-treeselect { border-color: red !important; }
      }

      p-treeSelect { width: 100%; }
    }
  `]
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

  onNodeSelectEvent(event: any): void {
    this.nodeSelect.emit(event);
  }

  onNodeUnselectEvent(event: any): void {
    this.nodeUnselect.emit(event);
  }
}
