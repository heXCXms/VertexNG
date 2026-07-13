import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { UiButtonComponent } from '@vertexng/design-system/material/actions/ui-button/ui-button.component';
import { UiDialogComponent } from '@vertexng/design-system/material/overlays/ui-dialog/ui-dialog.component';
import {
  DrawerCloseReason,
  DrawerResizeEvent,
  UiDrawerComponent
} from '@vertexng/design-system/material/overlays/ui-drawer/ui-drawer.component';
import { UiMenuComponent } from '@vertexng/design-system/material/overlays/ui-menu/ui-menu.component';
import { UiPopoverComponent } from '@vertexng/design-system/material/overlays/ui-popover/ui-popover.component';
import { MenuItem } from '@vertexng/design-system-types/interface/MenuItem';
import { DocsPageComponent, DocsPageSection } from '../docs-page/docs-page.component';
import { ExamplePreviewComponent } from '../shared/example-preview.component';
import { ExamplesLayoutComponent } from '../shared/examples-layout.component';
import { UIOverlaysExampleTemplate } from './overlays-example-preview';

@Component({
  selector: 'app-overlays-examples',
  standalone: true,
  imports: [DocsPageComponent, UiButtonComponent, UiDialogComponent, UiDrawerComponent, UiMenuComponent, UiPopoverComponent, ExamplePreviewComponent, ExamplesLayoutComponent],
  template: `
    <app-docs-page
      kicker="Overlays"
      [title]="pageTitle()"
      [description]="pageDescription()"
      [sections]="sections()"
    >
      <div class="docs-status-row" aria-label="Overlay interaction status">
        <span class="docs-status-chip">Menu: {{ menuStatus() }}</span>
        <span class="docs-status-chip">Dialog: {{ dialogStatus() }}</span>
        <span class="docs-status-chip">Popover: {{ popoverStatus() }}</span>
        <span class="docs-status-chip">Drawer: {{ drawerStatus() }}</span>
      </div>

      @if (isActive('menu')) {
      <app-examples-layout
        id="menu"
        kicker="Examples"
        title="Menu"
        description="Inline and popup menus with icons, descriptions, shortcuts, badges, disabled options, and typed selection events."
      >
        <div class="example-grid">
          <app-example-preview title="Menu" description="Inline and popup menus with icons, descriptions, shortcuts, badges, disabled options, and typed selection events." [htmlCode]="examples.overlays1.html" [tsCode]="examples.overlays1.ts">
          <div preview>
            <div class="example-preview example-preview--wrap">
              <ui-menu
                ariaLabel="Record actions"
                [items]="menuItems"
                (itemSelected)="onMenuItemSelected($event)"
              />
            </div>

          </div>
        </app-example-preview>
                    <app-example-preview title="Menu 1" description="Inline and popup menus with icons, descriptions, shortcuts, badges, disabled options, and typed selection events." [htmlCode]="examples.overlays2Item1.html" [tsCode]="examples.overlays2.ts">
            <div preview class="example-preview example-preview--wrap">
              <ui-menu
              ariaLabel="More actions"
              [items]="menuItems"
              [popup]="true"
              triggerLabel="Open Menu"
              triggerIcon="ellipsis-v"
              [triggerOutlined]="true"
              (show)="menuStatus.set('More actions opened')"
              (hide)="onMenuHide('More actions')"
              (itemSelected)="onMenuItemSelected($event)"
              />
            </div>
          </app-example-preview>

          <app-example-preview title="Menu 2" description="Inline and popup menus with icons, descriptions, shortcuts, badges, disabled options, and typed selection events." [htmlCode]="examples.overlays2Item2.html" [tsCode]="examples.overlays2.ts">
            <div preview class="example-preview example-preview--wrap">
              <ui-menu
              ariaLabel="Danger actions"
              [items]="dangerMenuItems"
              [popup]="true"
              triggerIcon="trash"
              triggerVariant="danger"
              triggerAriaLabel="Open danger actions"
              (show)="menuStatus.set('Danger actions opened')"
              (hide)="onMenuHide('Danger actions')"
              (itemSelected)="onMenuItemSelected($event)"
              />
            </div>
          </app-example-preview>

          <app-example-preview title="Menu 3" description="Inline and popup menus with icons, descriptions, shortcuts, badges, disabled options, and typed selection events." [htmlCode]="examples.overlays2Item3.html" [tsCode]="examples.overlays2.ts">
            <div preview class="example-preview example-preview--wrap">
              <ui-menu
              ariaLabel="Empty actions"
              [items]="emptyMenuItems"
              [popup]="true"
              triggerLabel="Empty Menu"
              triggerIcon="inbox"
              [triggerOutlined]="true"
              emptyMessage="No actions match this record"
              (show)="menuStatus.set('Empty actions opened')"
              (hide)="onMenuHide('Empty actions')"
              />
            </div>
          </app-example-preview>
        </div>
      </app-examples-layout>
      }

      @if (isActive('dialog')) {
      <app-examples-layout
        id="dialog"
        kicker="Examples"
        title="Dialog"
        description="Modal confirmation surfaces with responsive width, semantic actions, mask dismissal, and loading state."
      >
                <div summary>
          <ui-dialog
          header="Confirm Action"
          [visible]="dialogVisible()"
          (visibleChange)="dialogVisible.set($event)"
          confirmLabel="Apply"
          confirmSeverity="success"
          width="32rem"
          (confirm)="confirmDialog()"
          (cancel)="dialogVisible.set(false)"
          (onShow)="dialogStatus.set('Confirm dialog opened')"
          (onHide)="onConfirmDialogHide()"
          >
          <p class="muted-copy">This modal uses built-in header, footer, Escape close, and responsive breakpoint sizing.</p>
          </ui-dialog>

          <ui-dialog
          header="Dismissable Mask"
          [visible]="dismissDialogVisible()"
          (visibleChange)="dismissDialogVisible.set($event)"
          [dismissableMask]="true"
          [showConfirmButton]="false"
          cancelLabel="Close"
          position="top"
          width="28rem"
          (onShow)="dialogStatus.set('Mask dialog opened')"
          (onHide)="dialogStatus.set('Mask dialog closed')"
          >
          <p class="muted-copy">Clicking the backdrop or pressing Escape closes this dialog.</p>
          </ui-dialog>

          <ui-dialog
          header="Workspace Dialog"
          [visible]="workspaceDialogVisible()"
          (visibleChange)="workspaceDialogVisible.set($event)"
          [draggable]="true"
          [resizable]="true"
          [maximizable]="true"
          [showConfirmButton]="false"
          cancelLabel="Done"
          width="40rem"
          height="24rem"
          [minWidth]="360"
          [minHeight]="240"
          (cancel)="workspaceDialogVisible.set(false)"
          (onShow)="dialogStatus.set('Workspace dialog opened')"
          (onHide)="dialogStatus.set('Workspace dialog closed')"
          >
          <div class="workspace-dialog-demo">
          <div class="workspace-dialog-demo__panel">
          <span>Queue</span>
          <strong>18 records</strong>
          </div>
          <div class="workspace-dialog-demo__panel">
          <span>Owner</span>
          <strong>Operations</strong>
          </div>
          <div class="workspace-dialog-demo__panel">
          <span>Status</span>
          <strong>Ready for review</strong>
          </div>
          <p class="muted-copy">Drag the header, resize from the lower-right handle, or maximize the dialog for dense workflow content.</p>
          </div>
          </ui-dialog>
        </div>

        <app-example-preview title="Open Dialog" description="Open Dialog overlay example." [htmlCode]="examples.confirmDialog.html" [tsCode]="examples.confirmDialog.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button label="Open Dialog" icon="window-maximize" (onClick)="dialogVisible.set(true)" />
          </div>
        </app-example-preview>

        <app-example-preview title="Mask Dismiss" description="Mask Dismiss overlay example." [htmlCode]="examples.maskDialog.html" [tsCode]="examples.maskDialog.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button label="Mask Dismiss" variant="secondary" icon="window-minimize" (onClick)="dismissDialogVisible.set(true)" />
          </div>
        </app-example-preview>

        <app-example-preview title="Workspace Dialog" description="Workspace Dialog overlay example." [htmlCode]="examples.workspaceDialog.html" [tsCode]="examples.workspaceDialog.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button label="Workspace Dialog" variant="secondary" icon="arrows-alt" (onClick)="workspaceDialogVisible.set(true)" />
          </div>
        </app-example-preview>
      </app-examples-layout>
      }

      @if (isActive('popover')) {
      <app-examples-layout
        id="popover"
        kicker="Examples"
        title="Popover"
        description="Connected overlays for lightweight contextual content and loading states."
      >
                <div summary>
          <app-ui-popover
          #detailsPopover
          ariaLabel="Record details"
          position="bottom"
          [showArrow]="false"
          maxWidth="22rem"
          (opened)="popoverStatus.set('Details opened')"
          (closed)="popoverStatus.set('Details closed')"
          >
          <div class="popover-content">
          <strong>Account summary</strong>
          <span>Owner: Platform Operations</span>
          <span>Status: Active</span>
          <button class="popover-action" type="button" (click)="detailsPopover.hide()">Close</button>
          </div>
          </app-ui-popover>

          <app-ui-popover
          #loadingPopover
          ariaLabel="Loading preview"
          [loading]="true"
          position="right"
          [showArrow]="false"
          (opened)="popoverStatus.set('Loading opened')"
          (closed)="popoverStatus.set('Loading closed')"
          />

          <app-ui-popover
          #modalPopover
          ariaLabel="Guided action"
          position="bottom"
          [showArrow]="false"
          [showBackdrop]="true"
          [closeOnOutsideClick]="false"
          maxWidth="24rem"
          (opened)="popoverStatus.set('Modal popover opened')"
          (closed)="popoverStatus.set('Modal popover closed')"
          >
          <div class="popover-content">
          <strong>Guided action</strong>
          <span>Backdrop mode keeps keyboard focus inside the popover until the workflow is closed.</span>
          <button class="popover-action" type="button" (click)="modalPopover.hide()">Close</button>
          </div>
          </app-ui-popover>
        </div>

        <app-example-preview title="Details" description="Details overlay example." [htmlCode]="examples.detailsPopover.html" [tsCode]="examples.detailsPopover.ts">
          <div preview class="example-preview example-preview--wrap">
            <button class="popover-trigger" type="button" #detailsTrigger (click)="detailsPopover.toggle($event, detailsTrigger)">
            Details
            </button>
          </div>
        </app-example-preview>

        <app-example-preview title="Loading" description="Loading overlay example." [htmlCode]="examples.loadingPopover.html" [tsCode]="examples.loadingPopover.ts">
          <div preview class="example-preview example-preview--wrap">
            <button class="popover-trigger" type="button" #loadingTrigger (click)="loadingPopover.toggle($event, loadingTrigger)">
            Loading
            </button>
          </div>
        </app-example-preview>

        <app-example-preview title="Modal Popover" description="Modal Popover overlay example." [htmlCode]="examples.modalPopover.html" [tsCode]="examples.modalPopover.ts">
          <div preview class="example-preview example-preview--wrap">
            <button class="popover-trigger" type="button" #modalTrigger (click)="modalPopover.toggle($event, modalTrigger)">
            Modal Popover
            </button>
          </div>
        </app-example-preview>
      </app-examples-layout>
      }

      @if (isActive('drawer')) {
      <app-examples-layout
        id="drawer"
        kicker="Examples"
        title="Drawer"
        description="Responsive side and bottom panels for details, filters, and focused workflows."
      >
                <div summary>
          <ui-drawer
          #detailsDrawer
          header="Account Details"
          subheader="Right modal drawer with footer actions and resize handle."
          [(open)]="detailsDrawerOpen"
          size="30rem"
          [resizable]="true"
          [minSize]="320"
          [maxSize]="640"
          [showFooter]="true"
          (onHide)="onDrawerHide('Details', $event)"
          (resizeEnd)="onDrawerResizeEnd($event)"
          (resizeStart)="drawerStatus.set('Details resize started')"
          (resize)="onDrawerResize($event)"
          >
          <div class="drawer-demo-content">
          <div class="drawer-summary-row">
          <span>Owner</span>
          <strong>Platform Operations</strong>
          </div>
          <div class="drawer-summary-row">
          <span>Status</span>
          <strong>Active</strong>
          </div>
          <div class="drawer-summary-row">
          <span>Renewal</span>
          <strong>Dec 18, 2026</strong>
          </div>
          <p class="muted-copy">Use this surface for record summaries, edit forms, and review flows that need more room than a popover.</p>
          </div>
          <div drawer-footer class="drawer-footer-actions">
          <ui-button label="Cancel" variant="secondary" [outlined]="true" (onClick)="detailsDrawer.closeDrawer()" />
          <ui-button label="Save" icon="check" (onClick)="detailsDrawer.closeDrawer()" />
          </div>
          </ui-drawer>

          <ui-drawer
          header="Filters"
          subheader="Left modal drawer with mask dismissal."
          [(open)]="filtersDrawerOpen"
          position="left"
          size="24rem"
          (onHide)="onDrawerHide('Filters', $event)"
          >
          <div class="drawer-filter-list">
          <label><input type="checkbox" checked /> Active records</label>
          <label><input type="checkbox" /> Pending approval</label>
          <label><input type="checkbox" /> High priority</label>
          <label><input type="checkbox" /> Assigned to me</label>
          </div>
          </ui-drawer>

          <ui-drawer
          header="Recent Activity"
          subheader="Bottom non-modal drawer that keeps the page available."
          [(open)]="activityDrawerOpen"
          position="bottom"
          size="18rem"
          [modal]="false"
          [dismissible]="false"
          (onHide)="onDrawerHide('Activity', $event)"
          >
          <div class="drawer-activity-list">
          <span>08:15 - Record approved by Finance</span>
          <span>09:40 - SLA rule changed</span>
          <span>11:20 - Comment added by Operations</span>
          </div>
          </ui-drawer>
        </div>

        <app-example-preview title="Details Drawer" description="Details Drawer overlay example." [htmlCode]="examples.detailsDrawer.html" [tsCode]="examples.detailsDrawer.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button label="Details Drawer" icon="sidebar" (onClick)="openDrawer('Details')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Filters" description="Filters overlay example." [htmlCode]="examples.filtersDrawer.html" [tsCode]="examples.filtersDrawer.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button label="Filters" variant="secondary" icon="filter" (onClick)="openDrawer('Filters')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Activity" description="Activity overlay example." [htmlCode]="examples.activityDrawer.html" [tsCode]="examples.activityDrawer.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-button label="Activity" variant="secondary" icon="list" (onClick)="openDrawer('Activity')" />
          </div>
        </app-example-preview>
      </app-examples-layout>
      }
    </app-docs-page>
  `,
  styles: [`
    .docs-status-row {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
      min-width: 0;
      margin-bottom: 1.25rem;
    }

    .popover-trigger,
    .popover-action {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      min-height: var(--ds-control-height);
      padding: 0 1rem;
      border: 1px solid var(--ds-control-border);
      border-radius: var(--ds-control-radius);
      background: var(--ds-surface-card);
      color: var(--ds-text);
      font: inherit;
      font-weight: 600;
      cursor: pointer;
    }

    .popover-trigger:focus-visible,
    .popover-action:focus-visible {
      outline: 0;
      box-shadow: var(--ds-focus-ring);
    }

    .popover-content {
      display: grid;
      gap: 0.5rem;
      min-width: 14rem;
      color: var(--ds-text);
    }

    .popover-content span {
      color: var(--ds-text-muted);
      font-size: 0.875rem;
    }

    .popover-action {
      justify-self: end;
      min-height: 2rem;
      margin-top: 0.25rem;
      padding-inline: 0.75rem;
      font-size: 0.8125rem;
    }

    .drawer-demo-content,
    .drawer-filter-list,
    .drawer-activity-list {
      display: grid;
      gap: 0.75rem;
    }

    .drawer-summary-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      padding: 0.75rem;
      border: 1px solid var(--ds-border);
      border-radius: var(--ds-control-radius);
      background: var(--ds-surface-muted);
    }

    .drawer-summary-row span,
    .drawer-activity-list span {
      color: var(--ds-text-muted);
      font-size: 0.875rem;
    }

    .drawer-summary-row strong {
      color: var(--ds-text);
      font-size: 0.875rem;
      text-align: right;
    }

    .drawer-footer-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      justify-content: flex-end;
    }

    .drawer-filter-list label {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      min-height: 2.75rem;
      padding: 0.75rem;
      border: 1px solid var(--ds-border);
      border-radius: var(--ds-control-radius);
      background: var(--ds-surface-card);
      color: var(--ds-text);
      font-weight: 600;
    }

    .workspace-dialog-demo {
      display: grid;
      gap: 0.75rem;
    }

    .workspace-dialog-demo__panel {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 1rem;
      min-width: 0;
      padding: 0.875rem;
      border: 1px solid var(--ds-border);
      border-radius: var(--ds-control-radius);
      background: var(--ds-surface-muted);
    }

    .workspace-dialog-demo__panel span {
      min-width: 0;
      overflow: hidden;
      color: var(--ds-text-muted);
      font-size: 0.875rem;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    .workspace-dialog-demo__panel strong {
      color: var(--ds-text);
      font-size: 0.875rem;
      text-align: right;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class OverlaysExamplesComponent {
  protected readonly examples = UIOverlaysExampleTemplate;

  private readonly route = inject(ActivatedRoute);
  private readonly routeSection = this.route.snapshot.routeConfig?.path?.split('/').pop() ?? 'all';
  protected readonly dialogVisible = signal(false);
  protected readonly dismissDialogVisible = signal(false);
  protected readonly workspaceDialogVisible = signal(false);
  protected readonly selectedMenuLabel = signal('None');
  protected readonly menuStatus = signal('Ready');
  protected readonly dialogStatus = signal('Ready');
  protected readonly popoverStatus = signal('Ready');
  protected readonly drawerStatus = signal('Ready');
  protected readonly detailsDrawerOpen = signal(false);
  protected readonly filtersDrawerOpen = signal(false);
  protected readonly activityDrawerOpen = signal(false);
  protected readonly drawerCloseReason = signal('None');
  protected readonly drawerResizeLabel = signal('30rem');

  protected readonly menuItems: MenuItem[] = [
    { label: 'View', description: 'Open the read-only details panel', icon: 'eye', shortcut: 'V', command: () => this.selectedMenuLabel.set('View') },
    { label: 'Edit', description: 'Modify editable fields', icon: 'pencil', badge: '2', shortcut: 'E', command: () => this.selectedMenuLabel.set('Edit') },
    { separator: true },
    { label: 'Archive', description: 'Move out of active work', icon: 'box', command: () => this.selectedMenuLabel.set('Archive') },
    { label: 'Locked', description: 'Requires elevated access', icon: 'lock', disabled: true },
    { label: 'Hidden action', visible: false, command: () => this.selectedMenuLabel.set('Hidden action') }
  ];

  protected readonly dangerMenuItems: MenuItem[] = [
    { label: 'Disable', description: 'Prevent future access', icon: 'ban', severity: 'warn', command: () => this.selectedMenuLabel.set('Disable') },
    { label: 'Delete', description: 'Permanent destructive action', icon: 'trash', severity: 'danger', shortcut: 'Del', command: () => this.selectedMenuLabel.set('Delete') }
  ];

  protected readonly emptyMenuItems: MenuItem[] = [
    { label: 'Hidden action', visible: false },
    { separator: true }
  ];

  private readonly allSections: DocsPageSection[] = [
    { id: 'menu', label: 'Menu' },
    { id: 'dialog', label: 'Dialog' },
    { id: 'popover', label: 'Popover' },
    { id: 'drawer', label: 'Drawer' }
  ];

  protected readonly pageTitle = computed(() => this.allSections.find(section => section.id === this.routeSection)?.label ?? 'Overlays');

  protected readonly pageDescription = computed(() => {
    const descriptions: Record<string, string> = {
      menu: 'Inline and popup menus with icons, descriptions, shortcuts, badges, disabled options, and typed selection events.',
      dialog: 'Modal confirmation surfaces with responsive width, semantic actions, mask dismissal, and loading state.',
      popover: 'Connected overlays for lightweight contextual content and loading states.',
      drawer: 'Responsive side and bottom panels for details, filters, and focused workflows.'
    };

    return descriptions[this.routeSection] ?? 'Menu and dialog examples for contextual actions and modal workflows.';
  });

  protected readonly sections = computed<DocsPageSection[]>(() => this.allSections.filter(section => this.isActive(section.id)));

  protected isActive(section: string): boolean {
    return this.routeSection === section || this.routeSection === 'all';
  }

  protected onMenuItemSelected(item: MenuItem): void {
    if (item.label) {
      this.selectedMenuLabel.set(item.label);
      this.menuStatus.set(`Selected ${item.label}`);
    }
  }

  protected onMenuHide(label: string): void {
    if (this.menuStatus() === `${label} opened`) {
      this.menuStatus.set(`${label} closed`);
    }
  }

  protected confirmDialog(): void {
    this.dialogVisible.set(false);
    this.dialogStatus.set('Action confirmed');
  }

  protected onConfirmDialogHide(): void {
    if (this.dialogStatus() !== 'Action confirmed') {
      this.dialogStatus.set('Confirm dialog closed');
    }
  }

  protected onDrawerResizeEnd(event: DrawerResizeEvent): void {
    this.drawerResizeLabel.set(event.size);
    this.drawerStatus.set(`Details resized to ${event.size}`);
  }

  protected onDrawerResize(event: DrawerResizeEvent): void {
    this.drawerResizeLabel.set(event.size);
    this.drawerStatus.set(`Details resizing ${event.size}`);
  }

  protected openDrawer(label: 'Details' | 'Filters' | 'Activity'): void {
    this.drawerStatus.set(`${label} opened`);

    if (label === 'Details') {
      this.detailsDrawerOpen.set(true);
    } else if (label === 'Filters') {
      this.filtersDrawerOpen.set(true);
    } else {
      this.activityDrawerOpen.set(true);
    }
  }

  protected onDrawerHide(label: string, reason: DrawerCloseReason): void {
    this.drawerCloseReason.set(reason);
    this.drawerStatus.set(`${label} closed by ${reason}`);
  }
}
