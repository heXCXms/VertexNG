import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { createUiId } from '@vertexng/design-system-types';
import { MatProgressBarModule } from '@angular/material/progress-bar';

export type ProgressBarMode = 'determinate' | 'indeterminate' | 'buffer' | 'query';
export type ProgressBarSeverity = 'primary' | 'success' | 'info' | 'warn' | 'danger';

interface ProgressBarView {
  accessibleLabel: string | null;
  accessibleValueText: string;
  ariaBusy: 'true' | null;
  ariaDescribedBy: string | null;
  ariaDisabled: 'true' | null;
  ariaLabelledBy: string | null;
  bufferId: string;
  bufferText: string;
  bufferValue: number;
  displayText: string;
  height: string;
  hint: string;
  hintId: string;
  id: string;
  label: string;
  labelId: string;
  mode: ProgressBarMode;
  progressClass: string;
  showBufferText: boolean;
  showHeaderValue: boolean;
  showLabel: boolean;
  value: number;
  wrapperClass: string;
}

@Component({
  selector: 'ui-progress-bar',
  standalone: true,
  imports: [MatProgressBarModule],
  templateUrl: './ui-progress-bar.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-progress-bar.component.scss'
})
export class UiProgressBarComponent {
  progressId = input<string>(createUiId('ui-progress-bar'));
  value = input<number>(0);
  bufferValue = input<number>(100);
  mode = input<ProgressBarMode>('determinate');
  label = input<string>('');
  ariaLabel = input<string>('');
  hint = input<string>('');
  disabled = input<boolean>(false);
  showValue = input<boolean>(true);
  showLabel = input<boolean>(true);
  unit = input<string>('%');
  valueText = input<string>('');
  valueTemplate = input<string>('{value}{unit}');
  height = input<string>('1rem');
  severity = input<ProgressBarSeverity>('primary');
  styleClass = input<string>('');

  protected readonly progressView = computed<ProgressBarView>(() => {
    const id = this.progressId();
    const mode = this.mode();
    const unit = this.unit();
    const value = Math.min(100, Math.max(0, Number(this.value()) || 0));
    const bufferValue = Math.min(100, Math.max(value, Number(this.bufferValue()) || 0));
    const displayValue = Math.round(value);
    const displayBufferValue = Math.round(bufferValue);
    const displayText = this.valueText() || this.formatValue(displayValue, unit);
    const label = this.label();
    const hint = this.hint();
    const showLabel = Boolean(label && this.showLabel());
    const showValue = this.showValue();
    const bufferId = `${id}-buffer`;
    const hintId = `${id}-hint`;
    const ids: string[] = [];
    const showBufferText = mode === 'buffer' && showValue;

    if (showBufferText) {
      ids.push(bufferId);
    }
    if (hint) {
      ids.push(hintId);
    }
    const isIndeterminate = mode === 'indeterminate' || mode === 'query';
    const classes = [this.styleClass()];
    if (this.severity() !== 'primary') {
      classes.push(`progress-${this.severity()}`);
    }

    return {
      accessibleLabel: showLabel ? null : this.ariaLabel() || label || 'Progress',
      accessibleValueText: mode === 'determinate'
        ? displayText
        : mode === 'buffer'
          ? `${displayText}, buffered ${displayBufferValue}${unit}`
          : 'Loading',
      ariaBusy: isIndeterminate ? 'true' : null,
      ariaDescribedBy: ids.length ? ids.join(' ') : null,
      ariaDisabled: this.disabled() ? 'true' : null,
      ariaLabelledBy: showLabel ? `${id}-label` : null,
      bufferId,
      bufferText: `Buffered ${displayBufferValue}${unit}`,
      bufferValue,
      displayText,
      height: this.height(),
      hint,
      hintId,
      id,
      label,
      labelId: `${id}-label`,
      mode,
      progressClass: classes.filter(Boolean).join(' '),
      showBufferText,
      showHeaderValue: (mode === 'determinate' || mode === 'buffer') && showValue,
      showLabel,
      value,
      wrapperClass: this.disabled() ? 'is-disabled' : ''
    };
  });

  private formatValue(value: number, unit: string): string {
    return this.valueTemplate()
      .replace('{value}', String(value))
      .replace('{unit}', unit);
  }
}
