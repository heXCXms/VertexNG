import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { Field } from '@angular/forms/signals';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { UiIconComponent } from '../../data-display/ui-icon/ui-icon.component';

export interface UiSegmentedOption<T = unknown> { label: string; value: T; icon?: string; disabled?: boolean; }

@Component({
  selector: 'ui-segmented-control',
  standalone: true,
  imports: [MatButtonToggleModule, UiIconComponent],
  templateUrl: './ui-segmented-control.component.html',
  styleUrl: './ui-segmented-control.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UiSegmentedControlComponent<T = unknown> {
  control = input.required<Field<T>>();
  options = input.required<readonly UiSegmentedOption<T>[]>();
  label = input('');
  hint = input('');
  ariaLabel = input('');
  disabled = input(false);
  readonly = input(false);
  valueChange = output<T>();
  protected field = computed(() => this.control()());
  protected isDisabled = computed(() => this.disabled() || this.readonly() || this.field().disabled() || this.field().readonly());
  protected select(value: T): void { if(this.isDisabled()) return; this.field().value.set(value); this.field().markAsDirty(); this.field().markAsTouched(); this.valueChange.emit(value); }
}
