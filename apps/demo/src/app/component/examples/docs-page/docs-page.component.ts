import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ApiDocsComponent } from '../shared/api-docs.component';
import { routeApiDocs } from '../shared/component-api.registry';

export interface DocsPageSection {
  id: string;
  label: string;
}

export interface DocsPageStat {
  value: string;
  label: string;
}

export interface DocsPageCodeExample {
  title: string;
  description?: string;
  language?: string;
  code: string;
  htmlCode?: string;
  typescriptCode?: string;
}

type DocsPageCodeTab = 'html' | 'ts';

interface DocsPageNavigationSection extends DocsPageSection {
  href: string;
}

@Component({
  selector: 'app-docs-page',
  standalone: true,
  imports: [ApiDocsComponent],
  template: `
    <div class="docs-content">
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

      <div class="docs-page-body">
        <ng-content />
      </div>

      @if (codeExamples().length) {
        <section id="code" class="docs-section docs-code-section">
          <div class="docs-section__header">
            <span class="docs-kicker">Developer</span>
            <h2>Code</h2>
            <p>Copy-ready usage patterns for the routed examples.</p>
          </div>

          <div class="docs-code-list">
            @for (example of codeExamples(); track example.title) {
              <article class="docs-code-example">
                <div class="docs-code-example__header">
                  <div>
                    <h3>{{ example.title }}</h3>
                    @if (example.description) {
                      <p>{{ example.description }}</p>
                    }
                  </div>
                  @if (hasCodeTabs(example)) {
                    <div class="docs-code-tabs" role="tablist" [attr.aria-label]="example.title + ' code tabs'">
                      <button
                        type="button"
                        role="tab"
                        [class.is-active]="activeCodeTab(example) === 'html'"
                        [attr.aria-selected]="activeCodeTab(example) === 'html'"
                        (click)="setCodeTab(example, 'html')"
                      >
                        HTML
                      </button>
                      <button
                        type="button"
                        role="tab"
                        [class.is-active]="activeCodeTab(example) === 'ts'"
                        [attr.aria-selected]="activeCodeTab(example) === 'ts'"
                        (click)="setCodeTab(example, 'ts')"
                      >
                        TS
                      </button>
                    </div>
                  } @else if (example.language) {
                    <span class="docs-code-language">{{ example.language }}</span>
                  }
                </div>
                <pre><code>{{ activeCode(example) }}</code></pre>
              </article>
            }
          </div>
        </section>
      }

      @if (apiDefinition(); as api) {
        <app-api-docs [title]="api.title" [selector]="api.selector" [rows]="api.rows" />
      }
    </div>

    <aside class="docs-toc" aria-label="On this page">
      <p>On This Page</p>
      @for (section of navigationSections(); track section.id) {
        <a [href]="section.href">{{ section.label }}</a>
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
        display: flex;
        flex-direction: column;
      }

      .docs-toc {
        order: -1;
        position: static;
        display: flex;
        align-items: center;
        gap: 0.5rem;
        width: min(100%, 56rem);
        height: auto;
        margin: 0 auto 2rem;
        overflow-x: auto;
        border: 0;
        border-bottom: 1px solid var(--ds-border);
        background: transparent;
        padding: 0 2rem 1rem;
      }

      .docs-toc p {
        flex: 0 0 auto;
        margin: 0;
      }

      .docs-toc a {
        flex: 0 0 auto;
        padding: 0.35rem 0.65rem;
        border: 1px solid var(--ds-border);
        border-radius: 0.25rem;
        background: var(--ds-surface-card);
      }
    }

    @media (max-width: 900px) {
      .docs-toc {
        width: 100%;
        padding: 0 1rem 1rem;
      }
    }

    .docs-code-section {
      min-width: 0;
    }

    .docs-code-list {
      display: grid;
      gap: 1rem;
      min-width: 0;
    }

    .docs-code-example {
      min-width: 0;
      overflow: hidden;
      border: 1px solid var(--ds-border);
      border-radius: 0.5rem;
      background: var(--ds-surface-card);
    }

    .docs-code-example__header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 1rem;
      min-width: 0;
      padding: 1rem 1rem 0.75rem;
      border-bottom: 1px solid var(--ds-border);
    }

    .docs-code-example__header h3 {
      margin: 0;
      color: var(--ds-text);
      font-size: 0.95rem;
    }

    .docs-code-example__header p {
      margin: 0.25rem 0 0;
      color: var(--ds-text-muted);
      font-size: 0.82rem;
    }

    .docs-code-language,
    .docs-code-tabs {
      flex: 0 0 auto;
      border: 1px solid var(--ds-border);
      border-radius: 0.25rem;
      color: var(--ds-text-muted);
      font-weight: 800;
    }

    .docs-code-language {
      padding: 0.2rem 0.5rem;
      color: var(--ds-text-muted);
      font-size: 0.72rem;
    }

    .docs-code-tabs {
      display: inline-flex;
      align-items: center;
      overflow: hidden;
      background: var(--ds-surface-muted);
    }

    .docs-code-tabs button {
      min-width: 2.75rem;
      border: 0;
      background: transparent;
      color: var(--ds-text-muted);
      cursor: pointer;
      font: inherit;
      font-size: 0.72rem;
      font-weight: 800;
      padding: 0.25rem 0.6rem;
    }

    .docs-code-tabs button.is-active {
      background: var(--ds-primary);
      color: var(--ds-primary-contrast);
    }

    .docs-code-example pre {
      max-width: 100%;
      margin: 0;
      overflow: auto;
      padding: 1rem;
      background: var(--ds-surface-muted);
    }

    .docs-code-example code {
      color: var(--ds-text);
      font: 0.8125rem/1.6 ui-monospace, SFMono-Regular, Consolas, 'Liberation Mono', monospace;
      white-space: pre;
    }

    :host {
      height: 100%;
      min-height: 0;
      overflow: hidden;
    }

    .docs-content,
    .docs-toc {
      min-height: 0;
    }

    .docs-page-body {
      width: min(100%, 72rem);
      min-width: 0;
      margin-inline: auto;
    }

    .docs-page-body > .docs-section {
      width: 100%;
    }

    @media (min-width: 901px) and (max-width: 1320px) {
      :host {
        display: block;
      }

      .docs-toc {
        display: none;
      }

      .docs-content {
        height: 100%;
      }
    }

    @media (max-width: 900px) {
      :host {
        display: block;
        height: auto;
        overflow: visible;
      }

      .docs-content {
        height: auto;
        overflow: visible;
      }
    }    `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DocsPageComponent {
  private readonly router = inject(Router);
  private readonly anchorPath = this.router.url.split('#')[0];
  private readonly codeTabs = signal<Record<string, DocsPageCodeTab>>({});
  protected readonly apiDefinition = computed(() => routeApiDocs(this.anchorPath));

  kicker = input<string>('VertexNG Registry');
  title = input.required<string>();
  description = input.required<string>();
  sections = input<DocsPageSection[]>([]);
  stats = input<DocsPageStat[]>([]);
  codeExamples = input<DocsPageCodeExample[]>([]);

  protected readonly navigationSections = computed<DocsPageNavigationSection[]>(() => {
    const sections = this.sections();
    const withCode = this.codeExamples().length ? [...sections, { id: 'code', label: 'Code' }] : sections;
    const visibleSections = this.apiDefinition() && !withCode.some(section => section.id === 'api')
      ? [...withCode, { id: 'api', label: 'API' }]
      : withCode;
    return visibleSections.map((section) => ({
      ...section,
      href: `${this.anchorPath}#${section.id}`
    }));
  });

  protected hasCodeTabs(example: DocsPageCodeExample): boolean {
    return Boolean((example.htmlCode || example.code) && (example.typescriptCode || example.language === 'Angular'));
  }

  protected activeCodeTab(example: DocsPageCodeExample): DocsPageCodeTab {
    return this.codeTabs()[example.title] ?? 'html';
  }

  protected setCodeTab(example: DocsPageCodeExample, tab: DocsPageCodeTab): void {
    this.codeTabs.update(tabs => ({ ...tabs, [example.title]: tab }));
  }

  protected activeCode(example: DocsPageCodeExample): string {
    if (!this.hasCodeTabs(example)) {
      return example.code;
    }

    return this.activeCodeTab(example) === 'ts' ? example.typescriptCode ?? this.defaultTypescriptCode(example) : example.htmlCode ?? example.code;
  }

  private defaultTypescriptCode(example: DocsPageCodeExample): string {
    return `@Component({
  selector: 'app-example',
  standalone: true,
  imports: [
    DocsPageComponent
  ],
  template: \`
${example.code}
  \`
})
export class ExampleComponent {}`;
  }
}
