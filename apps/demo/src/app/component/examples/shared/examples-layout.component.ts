import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type ExamplesLayoutColumns = 1 | 2 | 'auto';
export type ExamplesLayoutGap = 'sm' | 'md' | 'lg';

@Component({
  selector: 'app-examples-layout',
  standalone: true,
  host: {
    class: 'docs-section'
  },
  template: `
    <header class="docs-section__header">
      @if (kicker()) {
        <span class="docs-kicker">{{ kicker() }}</span>
      }
      <h2>{{ title() }}</h2>
      @if (description()) {
        <p>{{ description() }}</p>
      }
    </header>

    <ng-content select="[summary]" />

    <div class="examples-layout" [class]="layoutClass()" [style.--examples-layout-gap]="gapValue()" [style.--examples-layout-min]="minColumnWidth()">
      <ng-content />
    </div>
  `,
  styles: [`
    :host {
      display: block;
      min-width: 0;
    }

    .examples-layout {
      display: grid;
      align-items: stretch;
      gap: var(--examples-layout-gap);
      min-width: 0;
    }

    .examples-layout--auto {
      grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--examples-layout-min)), 1fr));
    }

    .examples-layout--one {
      grid-template-columns: minmax(0, 1fr);
    }

    .examples-layout--two {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .examples-layout--two:not(:has(> app-example-preview + app-example-preview)) {
      grid-template-columns: minmax(0, 1fr);
    }

    @media (max-width: 980px) {
      .examples-layout--two {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ExamplesLayoutComponent {
  title = input.required<string>();
  description = input<string>('');
  kicker = input<string>('Examples');
  columns = input<ExamplesLayoutColumns>('auto');
  gap = input<ExamplesLayoutGap>('md');
  minColumnWidth = input<string>('20rem');

  protected readonly layoutClass = computed(() => {
    const columns = this.columns();
    return columns === 1 ? 'examples-layout--one' : columns === 2 ? 'examples-layout--two' : 'examples-layout--auto';
  });

  protected readonly gapValue = computed(() => {
    const gaps: Record<ExamplesLayoutGap, string> = {
      sm: '0.75rem',
      md: '1rem',
      lg: '1.5rem'
    };

    return gaps[this.gap()];
  });
}
