import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { Field } from '@angular/forms/signals';
import { UiIconComponent } from '../../data-display/ui-icon/ui-icon.component';

export interface UiTransferOption { id:string; label:string; description?:string; disabled?:boolean; }

@Component({
  selector: 'ui-transfer-list',
  standalone: true,
  imports: [UiIconComponent],
  templateUrl: './ui-transfer-list.component.html',
  styleUrl: './ui-transfer-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiTransferListComponent {
  control = input.required<Field<string[]>>();
  options = input.required<readonly UiTransferOption[]>();
  label = input('Choose items');
  sourceLabel = input('Available');
  targetLabel = input('Chosen');
  filterable = input(true);
  disabled = input(false);
  readonly = input(false);
  valueChange = output<string[]>();
  protected sourceQuery = signal('');
  protected targetQuery = signal('');
  protected sourceSelection = signal(new Set<string>());
  protected targetSelection = signal(new Set<string>());
  protected field = computed(() => this.control()());
  protected isDisabled = computed(() => this.disabled() || this.readonly() || this.field().disabled() || this.field().readonly());
  protected available = computed(() => {const selected=new Set(this.field().value());const q=this.sourceQuery().trim().toLowerCase();return this.options().filter(item=>!selected.has(item.id)&&(!q||item.label.toLowerCase().includes(q)));});
  protected chosen = computed(() => {const ids=this.field().value();const byId=new Map(this.options().map(item=>[item.id,item]));const q=this.targetQuery().trim().toLowerCase();return ids.map(id=>byId.get(id)).filter((item):item is UiTransferOption=>Boolean(item)&&(!q||item!.label.toLowerCase().includes(q)));});
  protected value(event:Event):string{return (event.target as HTMLInputElement).value;}
  protected toggle(target:typeof this.sourceSelection,id:string):void {target.update(current=>{const next=new Set(current);next.has(id)?next.delete(id):next.add(id);return next;});}
  protected moveToTarget():void {this.commit([...this.field().value(),...this.sourceSelection()]);this.sourceSelection.set(new Set());}
  protected moveToSource():void {const removing=this.targetSelection();this.commit(this.field().value().filter(id=>!removing.has(id)));this.targetSelection.set(new Set());}
  private commit(value:string[]):void {if(this.isDisabled())return;this.field().value.set(value);this.field().markAsDirty();this.field().markAsTouched();this.valueChange.emit(value);}
}
