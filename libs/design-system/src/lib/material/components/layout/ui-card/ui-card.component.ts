import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatCardModule } from '@angular/material/card';

export type UiCardVariant = 'outlined' | 'elevated' | 'filled';
export type UiCardPadding = 'none' | 'small' | 'medium' | 'large';

interface UiCardView {
  readonly className: string;
  readonly ariaLabel: string | null;
  readonly ariaBusy: boolean | null;
  readonly ariaDisabled: boolean | null;
  readonly loading: boolean;
  readonly showProjectedHeader: boolean;
  readonly showTextHeader: boolean;
  readonly header: string;
  readonly subheader: string;
  readonly showFooter: boolean;
}

@Component({
  selector: 'ui-card',
  standalone: true,
  imports: [MatCardModule],
  templateUrl: './ui-card.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  styleUrl: './ui-card.component.scss'
})
export class UiCardComponent {
  header = input<string>('');
  subheader = input<string>('');
  styleClass = input<string>('');
  showHeader = input<boolean>(false);
  showFooter = input<boolean>(false);
  variant = input<UiCardVariant>('outlined');
  padding = input<UiCardPadding>('medium');
  interactive = input<boolean>(false);
  loading = input<boolean>(false);
  disabled = input<boolean>(false);
  ariaLabel = input<string>('');

  protected readonly cardView = computed<UiCardView>(() => {
    const header = this.header();
    const subheader = this.subheader();
    const loading = this.loading();
    const disabled = this.disabled();

    return {
      className: [
        'ui-card',
        `ui-card--${this.variant()}`,
        `ui-card--padding-${this.padding()}`,
        this.interactive() ? 'ui-card--interactive' : '',
        loading ? 'ui-card--loading' : '',
        disabled ? 'ui-card--disabled' : '',
        this.styleClass()
      ].filter(Boolean).join(' '),
      ariaLabel: this.ariaLabel() || header || null,
      ariaBusy: loading ? true : null,
      ariaDisabled: disabled ? true : null,
      loading,
      showProjectedHeader: this.showHeader(),
      showTextHeader: !!header || !!subheader,
      header,
      subheader,
      showFooter: this.showFooter()
    };
  });
}
