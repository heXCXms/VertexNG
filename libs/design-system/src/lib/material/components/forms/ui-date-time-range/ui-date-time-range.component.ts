import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Field } from '@angular/forms/signals';
import { MatDatepickerInputEvent, MatDatepickerModule } from '@angular/material/datepicker';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { provideNativeDateAdapter } from '@angular/material/core';

export interface UiDateTimeRangeValue { start: Date | null; end: Date | null; }

@Component({
  selector: 'ui-date-time-range',
  standalone: true,
  imports: [MatDatepickerModule, MatFormFieldModule, MatInputModule],
  providers: [provideNativeDateAdapter()],
  templateUrl: './ui-date-time-range.component.html',
  styleUrl: './ui-date-time-range.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiDateTimeRangeComponent {
  control = input.required<Field<UiDateTimeRangeValue>>();
  label = input('Date and time range');
  dateLabel = input('Date range');
  startPlaceholder = input('Start date');
  endPlaceholder = input('End date');
  hint = input('');
  required = input(false);
  disabled = input(false);
  readonly = input(false);
  min = input<Date | null>(null);
  max = input<Date | null>(null);
  timeStep = input(60);
  valueChange = output<UiDateTimeRangeValue>();
  protected field = computed(() => this.control()());
  protected start = computed(() => this.field().value().start);
  protected end = computed(() => this.field().value().end);
  protected isDisabled = computed(() => this.disabled() || this.readonly() || this.field().disabled() || this.field().readonly());
  protected time(value:Date|null):string { return value ? `${String(value.getHours()).padStart(2,'0')}:${String(value.getMinutes()).padStart(2,'0')}` : ''; }
  protected changeDate(key:'start'|'end',event:MatDatepickerInputEvent<Date>):void { const date=event.value; if(!date)return; const current=this.field().value()[key]; if(current)date.setHours(current.getHours(),current.getMinutes(),0,0); this.update(key,date); }
  protected changeTime(key:'start'|'end',event:Event):void { const raw=(event.target as HTMLInputElement).value; if(!raw)return; const [hours,minutes]=raw.split(':').map(Number); const date=new Date(this.field().value()[key] ?? new Date()); date.setHours(hours,minutes,0,0); this.update(key,date); }
  private update(key:'start'|'end',date:Date):void { if(this.isDisabled())return; const next={...this.field().value(),[key]:date}; if(next.start&&next.end&&next.end<next.start){if(key==='start')next.end=new Date(date);else next.start=new Date(date);} this.field().value.set(next); this.field().markAsDirty(); this.field().markAsTouched(); this.valueChange.emit(next); }
}
