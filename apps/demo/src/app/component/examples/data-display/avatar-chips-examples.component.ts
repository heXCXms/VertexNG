import { ChangeDetectionStrategy, Component } from '@angular/core';
import { UiAvatarComponent } from '@angular-signal-form-design-system/design-system/material/data-display/ui-avatar/ui-avatar.component';
import { UiChipComponent } from '@angular-signal-form-design-system/design-system/material/data-display/ui-chip/ui-chip.component';
import { DocsPageComponent, DocsPageSection, DocsPageStat } from '../docs-page/docs-page.component';

@Component({
  selector: 'app-avatar-chips-examples',
  standalone: true,
  imports: [DocsPageComponent, UiAvatarComponent, UiChipComponent],
  template: `
    <app-docs-page
      kicker="Data Display"
      title="Avatar & Chips"
      description="Identity and compact status primitives for dense workbench screens."
      [sections]="sections"
      [stats]="stats"
    >
      <section id="avatar" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Examples</span>
          <h2>Avatar</h2>
          <p>Fallback labels, icons, sizes, shapes, and badges.</p>
        </div>
        <div class="example-card">
          <div class="example-preview example-preview--wrap">
            <ui-avatar label="MS" />
            <ui-avatar label="AD" size="large" />
            <ui-avatar icon="pi pi-user" shape="square" size="xlarge" />
            <ui-avatar label="AL" badge="4" badgeSeverity="success" />
          </div>
        </div>
      </section>

      <section id="chips" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Examples</span>
          <h2>Chips</h2>
          <p>Semantic tags with optional icons and remove affordances.</p>
        </div>
        <div class="example-card">
          <div class="example-preview example-preview--wrap">
            <ui-chip label="Primary" />
            <ui-chip label="Success" severity="success" />
            <ui-chip label="Warning" severity="warn" icon="pi pi-exclamation-triangle" />
            <ui-chip label="Danger" severity="danger" [removable]="true" />
          </div>
        </div>
      </section>
    </app-docs-page>
  `,
  changeDetection: ChangeDetectionStrategy.Eager
})
export class AvatarChipsExamplesComponent {
  protected readonly sections: DocsPageSection[] = [
    { id: 'avatar', label: 'Avatar' },
    { id: 'chips', label: 'Chips' }
  ];

  protected readonly stats: DocsPageStat[] = [
    { value: 'ID', label: 'Avatar' },
    { value: 'Tag', label: 'Chip' },
    { value: 'Status', label: 'Badge' }
  ];
}
