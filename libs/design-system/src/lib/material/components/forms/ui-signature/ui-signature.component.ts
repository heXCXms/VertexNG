import { ChangeDetectionStrategy, Component, ElementRef, computed, input, output, signal, viewChild } from '@angular/core';
import { Field } from '@angular/forms/signals';
import { UiIconComponent } from '../../data-display/ui-icon/ui-icon.component';

interface SignaturePoint { x:number; y:number; }

@Component({
  selector: 'ui-signature',
  standalone: true,
  imports: [UiIconComponent],
  templateUrl: './ui-signature.component.html',
  styleUrl: './ui-signature.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiSignatureComponent {
  private canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private activeStroke: SignaturePoint[] | null = null;
  control = input.required<Field<string>>();
  label = input('Signature');
  hint = input('Draw your signature in the area below.');
  ariaLabel = input('Signature drawing area');
  disabled = input(false);
  readonly = input(false);
  lineWidth = input(2);
  lineColor = input('currentColor');
  valueChange = output<string>();
  protected strokes = signal<SignaturePoint[][]>([]);
  protected field = computed(() => this.control()());
  protected isDisabled = computed(() => this.disabled() || this.readonly() || this.field().disabled() || this.field().readonly());

  protected begin(event:PointerEvent):void { if(this.isDisabled()) return; const canvas=this.canvas().nativeElement; canvas.setPointerCapture(event.pointerId); this.prepare(canvas); this.activeStroke=[this.point(event,canvas)]; this.strokes.update(items=>[...items,this.activeStroke!]); }
  protected move(event:PointerEvent):void { if(!this.activeStroke || this.isDisabled()) return; const canvas=this.canvas().nativeElement; this.activeStroke.push(this.point(event,canvas)); this.redraw(); }
  protected end(event:PointerEvent):void { if(!this.activeStroke) return; const canvas=this.canvas().nativeElement; if(canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId); this.activeStroke=null; const value=canvas.toDataURL('image/png'); this.field().value.set(value); this.field().markAsDirty(); this.field().markAsTouched(); this.valueChange.emit(value); }
  protected undo():void { this.strokes.update(items=>items.slice(0,-1)); this.commit(); }
  protected clear():void { this.strokes.set([]); this.redraw(); this.field().value.set(''); this.field().markAsDirty(); this.field().markAsTouched(); this.valueChange.emit(''); }
  private commit():void { this.redraw(); const value=this.strokes().length?this.canvas().nativeElement.toDataURL('image/png'):''; this.field().value.set(value); this.field().markAsDirty(); this.valueChange.emit(value); }
  private prepare(canvas:HTMLCanvasElement):void { const rect=canvas.getBoundingClientRect(); const ratio=devicePixelRatio||1; const width=Math.max(1,Math.round(rect.width*ratio)); const height=Math.max(1,Math.round(rect.height*ratio)); if(canvas.width!==width||canvas.height!==height){canvas.width=width;canvas.height=height;this.redraw();} }
  private point(event:PointerEvent,canvas:HTMLCanvasElement):SignaturePoint { const rect=canvas.getBoundingClientRect(); return {x:(event.clientX-rect.left)*(canvas.width/rect.width),y:(event.clientY-rect.top)*(canvas.height/rect.height)}; }
  private redraw():void { const canvas=this.canvas().nativeElement; const context=canvas.getContext('2d'); if(!context)return; context.clearRect(0,0,canvas.width,canvas.height); context.strokeStyle=this.lineColor(); context.lineWidth=this.lineWidth()*(devicePixelRatio||1); context.lineCap='round'; context.lineJoin='round'; for(const stroke of this.strokes()){if(!stroke.length)continue;context.beginPath();context.moveTo(stroke[0].x,stroke[0].y);for(const point of stroke.slice(1))context.lineTo(point.x,point.y);context.stroke();} }
}
