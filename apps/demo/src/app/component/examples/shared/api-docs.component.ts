import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export interface ApiDocRow {
  property: string;
  description: string;
  type: string;
  defaultValue?: string;
}

@Component({
  selector: 'app-api-docs',
  standalone: true,
  template: `
    <section id="api" class="api-docs docs-section">
      <div class="docs-section__header">
        <span class="docs-kicker">API</span>
        <h2>{{ title() }}</h2>
        @if (selector()) {
          <p><code>{{ selector() }}</code></p>
        }
      </div>

      <div class="api-docs__table-wrap" tabindex="0" [attr.aria-label]="title() + ' horizontally scrollable table'">
        <table class="api-docs__table">
          <thead>
            <tr>
              <th>Property</th>
              <th>Description</th>
              <th>Type</th>
              <th>Default</th>
            </tr>
          </thead>
          <tbody>
            @for (row of rows(); track row.property) {
              <tr>
                <td><code>{{ row.property }}</code></td>
                <td>{{ row.description }}</td>
                <td><code class="api-docs__type">{{ row.type }}</code></td>
                <td><code>{{ row.defaultValue || '-' }}</code></td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </section>
  `,
  styles: [`
    :host {
      display: block;
      min-width: 0;
    }

    .api-docs__table-wrap {
      min-width: 0;
      overflow: auto;
      border: 1px solid var(--ds-border);
      border-radius: 0.375rem;
      background: var(--ds-surface-card);
    }

    .api-docs__table {
      width: 100%;
      min-width: 48rem;
      border-collapse: collapse;
      color: var(--ds-text);
      font-size: 0.875rem;
    }

    .api-docs__table th,
    .api-docs__table td {
      padding: 0.875rem 1rem;
      border-bottom: 1px solid var(--ds-border);
      text-align: left;
      vertical-align: top;
    }

    .api-docs__table th {
      background: var(--ds-surface-muted);
      color: var(--ds-text-muted);
      font-size: 0.75rem;
      font-weight: 800;
      letter-spacing: 0;
    }

    .api-docs__table tr:last-child td {
      border-bottom: 0;
    }

    .api-docs__table th:first-child,
    .api-docs__table td:first-child {
      width: 30%;
    }

    .api-docs__table th:nth-child(2),
    .api-docs__table td:nth-child(2) {
      width: 34%;
    }

    .api-docs__table code {
      display: inline;
      padding: 0.125rem 0.35rem;
      border: 1px solid var(--ds-border);
      border-radius: 0.25rem;
      background: var(--ds-surface-muted);
      color: var(--ds-text);
      font: 0.75rem/1.5 ui-monospace, SFMono-Regular, Consolas, 'Liberation Mono', monospace;
      overflow-wrap: anywhere;
      white-space: normal;
    }

    .api-docs__type {
      color: var(--ds-danger) !important;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ApiDocsComponent {
  title = input<string>('API');
  selector = input<string>('');
  rows = input.required<readonly ApiDocRow[]>();
}
