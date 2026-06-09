import { Component, input, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProgressBarModule } from 'primeng/progressbar';

export type ProgressBarMode = 'determinate' | 'indeterminate';

@Component({
  selector: 'ui-progress-bar',
  standalone: true,
  imports: [CommonModule, ProgressBarModule],
  template: `
    <div class="ui-progress-bar-wrapper">
      @if (label() && showLabel()) {
        <div class="ui-progress-header">
          <span class="ui-progress-label">{{ label() }}</span>
          @if (mode() === 'determinate' && showValue()) {
            <span class="ui-progress-value">{{ value() }}%</span>
          }
        </div>
      }

      <p-progressBar
        [value]="value()"
        [mode]="mode()"
        [showValue]="false"
        [styleClass]="progressBarClass()"
        [style]="{ height: height() }"
      />

      @if (hint()) {
        <small class="ui-progress-hint">{{ hint() }}</small>
      }
    </div>
  `,
  styles: [`
    .ui-progress-bar-wrapper {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      width: 100%;

      .ui-progress-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .ui-progress-label {
        font-weight: 500;
        color: #1e293b;
      }

      .ui-progress-value {
        font-weight: 600;
        color: #3b82f6;
      }

      .ui-progress-hint {
        color: #64748b;
        font-size: 0.875rem;
      }

      ::ng-deep {
        .p-progressbar {
          border-radius: 4px;
          overflow: hidden;
        }

        .p-progressbar-value {
          transition: width 0.3s ease;
        }

        .progress-success .p-progressbar-value { background: greenyellow; }
        .progress-info .p-progressbar-value { background: blue; }
        .progress-warn .p-progressbar-value { background: yellow; }
        .progress-danger .p-progressbar-value { background: red; }
      }
    }
  `]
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
