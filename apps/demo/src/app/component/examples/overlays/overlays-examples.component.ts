import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { UiButtonComponent } from '@angular-signal-form-design-system/design-system/material/actions/ui-button/ui-button.component';
import { UiDialogComponent } from '@angular-signal-form-design-system/design-system/material/overlays/ui-dialog/ui-dialog.component';
import { UiMenuComponent } from '@angular-signal-form-design-system/design-system/material/overlays/ui-menu/ui-menu.component';
import { MenuItem } from '@angular-signal-form-design-system/design-system-types/interface/MenuItem';
import { DocsPageComponent, DocsPageSection, DocsPageStat } from '../docs-page/docs-page.component';

@Component({
  selector: 'app-overlays-examples',
  standalone: true,
  imports: [DocsPageComponent, UiButtonComponent, UiDialogComponent, UiMenuComponent],
  template: `
    <app-docs-page
      kicker="Overlays"
      title="Overlays"
      description="Menu and dialog examples for contextual actions and modal workflows."
      [sections]="sections"
      [stats]="stats"
    >
      <section id="menu" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Examples</span>
          <h2>Menu</h2>
          <p>Inline and popup menus for contextual actions.</p>
        </div>
        <div class="example-card">
          <div class="example-preview example-preview--wrap">
            <ui-menu [items]="menuItems" />
            <ui-menu [items]="menuItems" [popup]="true" triggerLabel="Open Menu" />
          </div>
        </div>
      </section>

      <section id="dialog" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Examples</span>
          <h2>Dialog</h2>
          <p>Modal confirmation surface with built-in footer actions.</p>
        </div>
        <div class="example-card">
          <ui-button label="Open Dialog" icon="pi pi-window-maximize" (onClick)="dialogVisible.set(true)" />
          <ui-dialog
            header="Confirm Action"
            [visible]="dialogVisible()"
            (visibleChange)="dialogVisible.set($event)"
            confirmLabel="Apply"
            width="32rem"
          >
            <p class="muted-copy">This modal is opened from a lazy route and rendered through the shared overlay wrapper.</p>
          </ui-dialog>
        </div>
      </section>
    </app-docs-page>
  `,
  changeDetection: ChangeDetectionStrategy.Eager
})
export class OverlaysExamplesComponent {
  protected readonly dialogVisible = signal(false);

  protected readonly menuItems: MenuItem[] = [
    { label: 'View', icon: 'pi pi-eye' },
    { label: 'Edit', icon: 'pi pi-pencil' },
    { separator: true },
    { label: 'Archive', icon: 'pi pi-box' }
  ];

  protected readonly sections: DocsPageSection[] = [
    { id: 'menu', label: 'Menu' },
    { id: 'dialog', label: 'Dialog' }
  ];

  protected readonly stats: DocsPageStat[] = [
    { value: 'Menu', label: 'Context' },
    { value: 'Modal', label: 'Dialog' },
    { value: 'Lazy', label: 'Route' }
  ];
}
