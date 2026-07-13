import { NgStyle } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

import { createUiId } from '@vertexng/design-system-types';

export type DividerLayout = 'horizontal' | 'vertical';
export type DividerType = 'solid' | 'dashed' | 'dotted';
export type DividerAlign = 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom';
export type DividerSpacing = 'none' | 'small' | 'medium' | 'large';
export type DividerVariant = 'full' | 'inset';
export type DividerStyle = Record<string, string | number | null | undefined>;

interface DividerView {
  ariaHidden: 'true' | null;
  ariaLabel: string | null;
  ariaLabelledBy: string | null;
  ariaOrientation: DividerLayout | null;
  className: string;
  id: string;
  label: string;
  labelId: string;
  role: 'presentation' | 'separator';
  style: DividerStyle;
}

@Component({
  selector: 'ui-divider',
  standalone: true,
  imports: [NgStyle],
  templateUrl: './ui-divider.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-divider.component.scss'
})
export class UiDividerComponent {
  dividerId = input<string>(createUiId('ui-divider'));
  layout = input<DividerLayout>('horizontal');
  type = input<DividerType>('solid');
  align = input<DividerAlign>('center');
  label = input<string>('');
  ariaLabel = input<string>('');
  spacing = input<DividerSpacing>('medium');
  variant = input<DividerVariant>('full');
  decorative = input<boolean>(false);
  thickness = input<string>('');
  color = input<string>('');
  gap = input<string>('');
  inset = input<string>('');
  style = input<DividerStyle>({});
  styleClass = input<string>('');

  protected readonly dividerView = computed<DividerView>(() => {
    const id = this.dividerId();
    const layout = this.layout();
    const label = this.label();
    const explicitAriaLabel = this.ariaLabel();
    const decorative = this.decorative();
    const labelId = `${id}-label`;
    const ariaLabelledBy = !decorative && !explicitAriaLabel && label ? labelId : null;

    return {
      ariaHidden: decorative ? 'true' : null,
      ariaLabel: decorative || ariaLabelledBy ? null : explicitAriaLabel || label || null,
      ariaLabelledBy,
      ariaOrientation: decorative ? null : layout,
      className: [
        'ui-divider',
        `ui-divider--${layout}`,
        `ui-divider--${this.type()}`,
        `ui-divider--align-${this.align()}`,
        `ui-divider--spacing-${this.spacing()}`,
        `ui-divider--${this.variant()}`,
        this.styleClass()
      ].filter(Boolean).join(' '),
      id,
      label,
      labelId,
      role: decorative ? 'presentation' : 'separator',
      style: {
        '--ui-divider-color': this.color() || undefined,
        '--ui-divider-gap': this.gap() || undefined,
        '--ui-divider-inset': this.inset() || undefined,
        '--ui-divider-thickness': this.thickness() || undefined,
        ...this.style()
      }
    };
  });
}
