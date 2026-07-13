import { ChangeDetectionStrategy, Component, ElementRef, input, signal, viewChild } from '@angular/core';
import { UiIconComponent } from '@vertexng/design-system/material/data-display/ui-icon/ui-icon.component';

let nextExamplePreviewId = 0;

@Component({
  selector: 'app-example-preview',
  standalone: true,
  imports: [UiIconComponent],
  template: `
    <article class="example-preview-card">
      <div class="example-preview-card__canvas" #previewPanel tabindex="-1">
        <div class="example-preview-card__panel">
          <ng-content select="[preview]" />
          <ng-content />
        </div>
      </div>

      <div class="example-preview-card__meta">
        <div>
          <h3>{{ title() }}</h3>
          @if (description()) {
            <p>{{ description() }}</p>
          }
        </div>
      </div>

      @if (showCode()) {
        <div class="example-preview-card__code" id="code-{{ exampleId() }}">
          @if (htmlCode()) {
            <section>
              <h4>HTML</h4>
              <pre><code>{{ htmlCode() }}</code></pre>
            </section>
          }
          @if (tsCode()) {
            <section>
              <h4>TypeScript</h4>
              <pre><code>{{ tsCode() }}</code></pre>
            </section>
          }
          <ng-content select="[html-code]" />
          <ng-content select="[ts-code]" />
        </div>
      }

      <div class="example-preview-card__actions" aria-label="Example actions">
        <button type="button" title="Preview" (click)="focusPreview()">
          <ui-icon name="bolt" size="small" />
          <span>Preview</span>
        </button>
        <button
          type="button"
          title="Code"
          [class.is-active]="showCode()"
          [attr.aria-expanded]="showCode()"
          [attr.aria-controls]="'code-' + exampleId()"
          (click)="toggleCode()"
        >
          <ui-icon name="code" size="small" />
          <span>Code</span>
        </button>
      </div>
    </article>
  `,
  styles: [`
    :host {
      display: block;
      min-width: 0;
    }

    .example-preview-card {
      display: flex;
      flex-direction: column;
      height: 100%;
      min-width: 0;
      overflow: hidden;
      border: 1px solid var(--ds-border);
      border-radius: 0.375rem;
      background: var(--ds-surface-card);
    }

    .example-preview-card__canvas {
      min-width: 0;
      background: var(--ds-surface-card);
    }

    .example-preview-card__canvas:focus-visible {
      outline: 2px solid var(--ds-accent);
      outline-offset: -2px;
    }

    .example-preview-card__panel {
      min-width: 0;
      padding: 1.5rem;
    }

    .example-preview-card__code {
      display: grid;
      gap: 1rem;
      max-height: 34rem;
      overflow: auto;
      padding: 1rem 1.5rem;
      border-top: 1px solid var(--ds-border);
      background: var(--ds-surface-muted);
      color: var(--ds-text);
      font: 0.8125rem/1.7 ui-monospace, SFMono-Regular, Consolas, 'Liberation Mono', monospace;
      white-space: pre;
    }

    .example-preview-card__code h4 {
      margin: 0 0 0.5rem;
      color: var(--ds-text-muted);
      font: 700 0.72rem/1.2 Inter, ui-sans-serif, system-ui, sans-serif;
      text-transform: uppercase;
    }

    .example-preview-card__code pre,
    .example-preview-card__code code {
      margin: 0;
      color: inherit;
      font: inherit;
      white-space: pre;
    }

    .example-preview-card__meta {
      display: flex;
      align-items: start;
      justify-content: space-between;
      gap: 1rem;
      min-width: 0;
      padding: 1rem 1.5rem;
      border-top: 1px solid var(--ds-border);
      background: var(--ds-surface-card);
    }

    .example-preview-card__meta h3 {
      margin: 0;
      color: var(--ds-text);
      font-size: 0.95rem;
      font-weight: 800;
      line-height: 1.25;
    }

    .example-preview-card__meta p {
      margin: 0.35rem 0 0;
      color: var(--ds-text-muted);
      font-size: 0.875rem;
      line-height: 1.55;
    }

    .example-preview-card__actions {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.35rem;
      min-height: 2.5rem;
      border-top: 1px dashed var(--ds-border);
      background: var(--ds-surface-card);
    }

    .example-preview-card__actions button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 0.35rem;
      min-width: 5.5rem;
      height: 2rem;
      padding: 0 0.65rem;
      border: 0;
      border-radius: 0.25rem;
      background: transparent;
      color: var(--ds-text-muted);
      cursor: pointer;
      font: inherit;
    }

    .example-preview-card__actions button.is-active,
    .example-preview-card__actions button:hover:not(:disabled) {
      color: var(--ds-text);
      background: var(--ds-surface-muted);
    }

    .example-preview-card__actions span {
      font-size: 0.78rem;
      font-weight: 800;
    }

    .example-preview-card {
      display: flex;
      flex-direction: column;
      height: 100%;
      position: relative;
      box-shadow: var(--ds-shadow-sm);
      transition: border-color 140ms ease, transform 140ms ease, box-shadow 140ms ease;
    }

    .example-preview-card:hover {
      border-color: var(--ds-border-strong);
      transform: translateY(-2px);
    }

    .example-preview-card::before {
      position: absolute;
      top: 0;
      left: 0;
      z-index: 1;
      width: 2.5rem;
      height: 2px;
      background: var(--ds-accent);
      content: '';
      pointer-events: none;
    }

    .example-preview-card__canvas {
      background: var(--ds-surface-panel);
    }

    .example-preview-card__panel {
      min-height: 7rem;
    }

    .example-preview-card__meta {
      padding-left: 1.25rem;
      border-left: 2px solid var(--ds-accent);
    }

    .example-preview-card__meta h3 {
      font-size: 0.9rem;
      font-weight: 750;
    }

    .example-preview-card__code {
      background: var(--ds-surface-ground);
      font-size: 0.78rem;
    }

    .example-preview-card__code h4 {
      color: var(--ds-accent);
      font: 750 0.64rem/1.2 ui-monospace, SFMono-Regular, Consolas, monospace;
      letter-spacing: 0.08em;
    }

    .example-preview-card__actions {
      justify-content: flex-end;
      gap: 0.25rem;
      min-height: 2.65rem;
      padding: 0 0.65rem;
      border-top-style: solid;
    }

    .example-preview-card__actions button {
      min-width: 5rem;
      height: 1.9rem;
      border: 1px solid transparent;
      border-radius: 0.2rem;
    }

    .example-preview-card__actions button.is-active,
    .example-preview-card__actions button:hover:not(:disabled) {
      border-color: var(--ds-accent-border);
      background: var(--ds-accent-soft);
      color: var(--ds-accent);
    }
    @media (max-width: 720px) {
      .example-preview-card__panel,
      .example-preview-card__meta,
      .example-preview-card__code {
        padding-inline: 1rem;
      }

      .example-preview-card__meta {
        flex-direction: column;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ExamplePreviewComponent {
  title = input.required<string>();
  description = input<string>('');
  htmlCode = input<string>('');
  tsCode = input<string>('');
  exampleId = input<string>(`example-preview-${nextExamplePreviewId++}`);

  private readonly previewPanel = viewChild<ElementRef<HTMLElement>>('previewPanel');
  protected readonly showCode = signal(false);

  protected toggleCode(): void {
    this.showCode.update(value => !value);
  }

  protected focusPreview(): void {
    this.showCode.set(false);
    this.previewPanel()?.nativeElement.focus();
  }
}
