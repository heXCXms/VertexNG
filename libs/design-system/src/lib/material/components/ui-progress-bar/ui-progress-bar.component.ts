import { Component, input, computed, ChangeDetectionStrategy } from '@angular/core';

import { MatProgressBarModule } from '@angular/material/progress-bar';

export type ProgressBarMode = 'determinate' | 'indeterminate';

@Component({
  selector: 'ui-progress-bar',
  standalone: true,
  imports: [MatProgressBarModule],
  templateUrl: './ui-progress-bar.component.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './ui-progress-bar.component.scss'
})
export class UiProgressBarComponent {
  value = input<number>(0);
  mode = input<ProgressBarMode>('determinate');
  label = input<string>('');
  hint = input<string>('');
  showValue = input<boolean>(true);
  showLabel = input<boolean>(true);
  height = input<string>('1rem');
  severity = input<'primary' | 'success' | 'info' | 'warn' | 'danger'>('primary');
  styleClass = input<string>('');

  progressBarClass = computed(() => {
    const classes = [this.styleClass()];
    if (this.severity() !== 'primary') {
      classes.push(`progress-${this.severity()}`);
    }
    return classes.join(' ');
  });
}
