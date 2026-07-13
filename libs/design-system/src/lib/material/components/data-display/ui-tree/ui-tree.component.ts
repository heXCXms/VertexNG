import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, effect, input, output, signal } from '@angular/core';
import { UiIconComponent } from '../ui-icon/ui-icon.component';

export interface UiTreeNode { id:string; label:string; icon?:string; disabled?:boolean; children?:readonly UiTreeNode[]; }

@Component({
  selector: 'ui-tree',
  standalone: true,
  imports: [UiIconComponent, NgTemplateOutlet],
  templateUrl: './ui-tree.component.html',
  styleUrl: './ui-tree.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiTreeComponent {
  nodesInput = input.required<readonly UiTreeNode[]>({alias:'nodes'});
  ariaLabel = input('Tree');
  selectedId = input<string|null>(null);
  defaultExpandedIds = input<readonly string[]>([]);
  nodeSelect = output<UiTreeNode>();
  protected expanded = signal(new Set<string>());
  constructor(){effect(()=>this.expanded.set(new Set(this.defaultExpandedIds())));}
  protected toggle(id:string):void {this.expanded.update(current=>{const next=new Set(current);next.has(id)?next.delete(id):next.add(id);return next;});}
  protected select(node:UiTreeNode):void {if(!node.disabled)this.nodeSelect.emit(node);}
}
