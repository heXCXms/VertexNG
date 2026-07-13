import { NgTemplateOutlet } from '@angular/common';
import { ChangeDetectionStrategy, Component, TemplateRef, input, output } from '@angular/core';

@Component({
  selector: 'ui-list',
  standalone: true,
  imports: [NgTemplateOutlet],
  templateUrl: './ui-list.component.html',
  styleUrl: './ui-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiListComponent<T> {
  items = input.required<readonly T[]>();
  itemTemplate = input.required<TemplateRef<{ $implicit:T; index:number; selected:boolean }>>();
  ariaLabel = input('Items');
  selectionMode = input<'none'|'single'|'multiple'>('none');
  trackBy = input<(item:T,index:number)=>unknown>((_,index)=>index);
  isSelected = input<(item:T)=>boolean>(()=>false);
  isDisabled = input<(item:T)=>boolean>(()=>false);
  itemSelect = output<T>();
  protected select(item:T):void { if(!this.isDisabled()(item))this.itemSelect.emit(item); }
}
