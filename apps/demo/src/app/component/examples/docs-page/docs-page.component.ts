import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export interface DocsPageSection {
  id: string;
  label: string;
}

export interface DocsPageStat {
  value: string;
  label: string;
}

@Component({
  selector: 'app-docs-page',
  standalone: true,
  template: `
    <main class="docs-content">
      <section class="docs-hero">
        <div>
          <span class="docs-kicker">{{ kicker() }}</span>
          <h1>{{ title() }}</h1>
          <p>{{ description() }}</p>
        </div>

        @if (stats().length) {
          <div class="docs-hero__stats">
            @for (stat of stats(); track stat.label) {
              <div>
                <strong>{{ stat.value }}</strong>
                <span>{{ stat.label }}</span>
              </div>
            }
          </div>
        }
      </section>

      <ng-content />
    </main>

    <aside class="docs-toc" aria-label="On this page">
      <p>On This Page</p>
      @for (section of sections(); track section.id) {
        <a [href]="'#' + section.id">{{ section.label }}</a>
      }
    </aside>
  `,
  styles: [`
    :host {
      display: grid;
      grid-template-columns: minmax(0, 1fr) 11rem;
      min-width: 0;
    }

    @media (max-width: 1320px) {
      :host {
        display: block;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.Eager
})
export class DocsPageComponent {
  kicker = input<string>('Angular Signal Form Design System');
  title = input.required<string>();
  description = input.required<string>();
  sections = input<DocsPageSection[]>([]);
  stats = input<DocsPageStat[]>([]);
}
