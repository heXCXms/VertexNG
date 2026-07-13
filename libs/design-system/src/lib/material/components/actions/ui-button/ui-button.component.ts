import { Component, computed, input, output, ChangeDetectionStrategy } from '@angular/core';
import { NgStyle } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { createUiId } from '@vertexng/design-system-types';
import { UiIconComponent } from '../../data-display/ui-icon/ui-icon.component';

export type ButtonVariant = 'success' | 'info' | 'warn' | 'danger' | 'help' | 'primary' | 'secondary' | 'contrast' | null | undefined;
type ButtonTone = Exclude<ButtonVariant, null | undefined>;
export type ButtonSize = 'small' | 'medium' | 'large' | undefined;
export type ButtonType = 'button' | 'submit' | 'reset';
export type ButtonStyle = Record<string, string | number | null | undefined>;

interface ButtonView {
  ariaBusy: 'true' | null;
  ariaControls: string | null;
  ariaExpanded: boolean | null;
  ariaLabel: string | null;
  ariaPressed: boolean | null;
  badge: string;
  badgeClasses: string;
  badgeStyle: ButtonStyle;
  classes: string;
  disabled: boolean;
  icon: string;
  iconAtEnd: boolean;
  iconAtStart: boolean;
  id: string;
  label: string;
  loading: boolean;
  loadingIcon: string;
  style: ButtonStyle;
  tabIndex: number | null;
  tooltip: string;
  tooltipDisabled: boolean;
  tooltipPosition: 'above' | 'below' | 'left' | 'right';
  type: ButtonType;
}

const BADGE_STYLES: Record<ButtonTone, ButtonStyle> = {
  primary: { background: 'var(--ds-primary)', color: 'var(--ds-primary-contrast)' },
  success: { background: 'color-mix(in srgb, var(--ds-success) 55%, black)', color: 'var(--ds-success-action-foreground)' },
  info: { background: 'var(--ds-info)', color: 'var(--ds-primary-contrast)' },
  warn: { background: 'var(--ds-warning)', color: 'var(--ds-warning-action-foreground)' },
  danger: { background: 'var(--ds-danger)', color: 'var(--ds-primary-contrast)' },
  help: { background: 'var(--ds-surface-muted)', color: 'var(--ds-text)' },
  secondary: { background: 'var(--ds-surface-muted)', color: 'var(--ds-text)' },
  contrast: { background: 'var(--ds-text)', color: 'var(--ds-surface-card)' }
};

@Component({
  selector: 'ui-button',
  standalone: true,
  imports: [NgStyle, MatButtonModule, MatProgressSpinnerModule, MatTooltipModule, UiIconComponent],
  templateUrl: './ui-button.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-button.component.scss'
})
export class UiButtonComponent {
  buttonId = input<string>(createUiId('ui-button'));
  type = input<ButtonType>('button');
  label = input<string>('');
  icon = input<string>('');
  iconPos = input<'left' | 'right' | 'top' | 'bottom'>('left');
  variant = input<ButtonVariant>('primary');
  severity = input<ButtonVariant>(undefined);
  size = input<ButtonSize>(undefined);
  outlined = input<boolean>(false);
  text = input<boolean>(false);
  link = input<boolean>(false);
  rounded = input<boolean>(false);
  raised = input<boolean>(false);
  disabled = input<boolean>(false);
  loading = input<boolean>(false);
  loadingIcon = input<string>('loader-circle');
  loadingLabel = input<string>('');
  badge = input<string>('');
  badgeSeverity = input<ButtonVariant>('info');
  tooltip = input<string>('');
  tooltipPosition = input<'top' | 'bottom' | 'left' | 'right'>('top');
  ariaLabel = input<string>('');
  ariaControls = input<string>('');
  ariaExpanded = input<boolean | null>(null);
  ariaPressed = input<boolean | null>(null);
  tabIndex = input<number | null>(null);
  fullWidth = input<boolean>(false);
  styleClass = input<string>('');
  style = input<ButtonStyle>({});

  onClick = output<Event>();

  protected readonly effectiveVariant = computed(() => this.severity() || this.variant() || 'primary');
  protected readonly displayLabel = computed(() => this.loading() && this.loadingLabel() ? this.loadingLabel() : this.label());
  isIconOnly = computed(() => !this.displayLabel() && !!this.icon());
  buttonAriaLabel = computed<string | null>(() => {
    const explicitLabel = this.ariaLabel().trim();
    const badge = this.badge().trim();

    if (explicitLabel) {
      return badge ? `${explicitLabel}, ${badge}` : explicitLabel;
    }

    if (this.isIconOnly()) {
      const iconLabel = this.tooltip().trim() || this.label().trim() || 'Action';
      return badge ? `${iconLabel}, ${badge}` : iconLabel;
    }

    if (badge) {
      const visibleLabel = this.displayLabel().trim() || this.label().trim();
      return visibleLabel ? `${visibleLabel}, ${badge}` : badge;
    }

    return null;
  });
  buttonClasses = computed(() => [
    'variant-' + this.effectiveVariant(),
    this.size() ? 'size-' + this.size() : '',
    this.outlined() ? 'is-outlined' : '',
    this.text() ? 'is-text' : '',
    this.link() ? 'is-link' : '',
    this.rounded() ? 'is-rounded' : '',
    this.raised() ? 'is-raised' : '',
    this.fullWidth() ? 'is-full-width' : '',
    this.isIconOnly() ? 'is-icon-only' : '',
    this.iconPos() === 'top' ? 'icon-top' : '',
    this.iconPos() === 'bottom' ? 'icon-bottom' : '',
    this.loading() ? 'is-loading' : '',
    this.styleClass()
  ].filter(Boolean).join(' '));
  badgeClasses = computed(() => `ui-button-badge badge-${this.badgeSeverity() || 'info'}`);
  badgeStyle = computed(() => BADGE_STYLES[this.badgeSeverity() || 'info']);
  readonly buttonView = computed<ButtonView>(() => {
    const loading = this.loading();
    const icon = this.icon();
    const iconPosition = this.iconPos();
    const loadingIcon = this.loadingIcon();

    return {
      ariaBusy: loading ? 'true' : null,
      ariaControls: this.ariaControls() || null,
      ariaExpanded: this.ariaExpanded(),
      ariaLabel: this.buttonAriaLabel(),
      ariaPressed: this.ariaPressed(),
      badge: this.badge(),
      badgeClasses: this.badgeClasses(),
      badgeStyle: this.badgeStyle(),
      classes: `ui-button ${this.buttonClasses()}`,
      disabled: this.disabled() || loading,
      icon,
      iconAtEnd: !loading && !!icon && (iconPosition === 'right' || iconPosition === 'bottom'),
      iconAtStart: !loading && !!icon && iconPosition !== 'right' && iconPosition !== 'bottom',
      id: this.buttonId(),
      label: this.displayLabel(),
      loading,
      loadingIcon,
      style: this.style(),
      tabIndex: this.tabIndex(),
      tooltip: this.tooltip(),
      tooltipDisabled: this.tooltipDisabled(),
      tooltipPosition: this.materialTooltipPosition(),
      type: this.type()
    };
  });

  materialTooltipPosition = computed(() => {
    const position = this.tooltipPosition();
    if (position === 'top') return 'above';
    if (position === 'bottom') return 'below';
    return position;
  });

  tooltipDisabled = computed(() => !this.tooltip());

  handleClick(event: Event): void {
    if (this.disabled() || this.loading()) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    this.onClick.emit(event);
  }
}
