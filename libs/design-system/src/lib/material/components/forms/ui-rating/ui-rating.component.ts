import { ChangeDetectionStrategy, Component, computed, input, output, signal } from '@angular/core';
import { Field } from '@angular/forms/signals';
import { UiIconComponent } from '../../data-display/ui-icon/ui-icon.component';

@Component({
  selector: 'ui-rating',
  standalone: true,
  imports: [UiIconComponent],
  templateUrl: './ui-rating.component.html',
  styleUrl: './ui-rating.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiRatingComponent {
  control = input.required<Field<number>>();
  label = input('Rating');
  hint = input('');
  ariaLabel = input('');
  max = input(5);
  required = input(false);
  disabled = input(false);
  readonly = input(false);
  clearable = input(true);
  valueChange = output<number>();
  protected hovered = signal(0);
  protected field = computed(() => this.control()());
  protected current = computed(() => Number(this.field().value() || 0));
  protected values = computed(() => Array.from({length: Math.max(1,this.max())},(_,i)=>i+1));
  protected displayValue = computed(() => this.hovered() || this.current());
  protected isDisabled = computed(() => this.disabled() || this.readonly() || this.field().disabled() || this.field().readonly());
  protected select(value:number):void { if(this.isDisabled()) return; this.field().value.set(value); this.field().markAsDirty(); this.field().markAsTouched(); this.valueChange.emit(value); }
}
