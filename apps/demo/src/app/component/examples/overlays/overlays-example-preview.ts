const exampleTypeScript = `import { signal } from '@angular/core';
import {
  DrawerCloseReason,
  DrawerResizeEvent,
  MenuItem
} from '@vertexng/design-system';

export class OverlaysExamplesComponent {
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

  protected isActive(section: string): boolean {
      return this.routeSection === section || this.routeSection === 'all';
    }

  protected onMenuItemSelected(item: MenuItem): void {
      if (item.label) {
        this.selectedMenuLabel.set(item.label);
        this.menuStatus.set(\`Selected \${item.label}\`);
      }
    }

  protected onMenuHide(label: string): void {
      if (this.menuStatus() === \`\${label} opened\`) {
        this.menuStatus.set(\`\${label} closed\`);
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
      this.drawerStatus.set(\`Details resized to \${event.size}\`);
    }

  protected onDrawerResize(event: DrawerResizeEvent): void {
      this.drawerResizeLabel.set(event.size);
      this.drawerStatus.set(\`Details resizing \${event.size}\`);
    }

  protected openDrawer(label: 'Details' | 'Filters' | 'Activity'): void {
      this.drawerStatus.set(\`\${label} opened\`);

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
      this.drawerStatus.set(\`\${label} closed by \${reason}\`);
    }
}`;

export const UIOverlaysExampleTemplate = {
  confirmDialog: { html: `<ui-button label="Open Dialog" (onClick)="dialogVisible.set(true)" />\n<ui-dialog header="Confirm Action" [visible]="dialogVisible()" (visibleChange)="dialogVisible.set($event)" />`, ts: exampleTypeScript },
  maskDialog: { html: `<ui-button label="Mask Dismiss" (onClick)="dismissDialogVisible.set(true)" />\n<ui-dialog header="Dismissable Mask" [visible]="dismissDialogVisible()" [dismissableMask]="true" />`, ts: exampleTypeScript },
  workspaceDialog: { html: `<ui-button label="Workspace Dialog" (onClick)="workspaceDialogVisible.set(true)" />\n<ui-dialog header="Workspace Dialog" [visible]="workspaceDialogVisible()" [draggable]="true" [resizable]="true" [maximizable]="true" />`, ts: exampleTypeScript },
  detailsPopover: { html: `<button #trigger type="button" (click)="detailsPopover.toggle($event, trigger)">Details</button>
<ui-popover #detailsPopover ariaLabel="Record details" position="right">
  <div class="popover-content">
    <strong>Account health</strong>
    <span>Renewal review is due in 14 days.</span>
  </div>
</ui-popover>`, ts: exampleTypeScript },
  loadingPopover: { html: `<button #trigger type="button" (click)="loadingPopover.toggle($event, trigger)">Loading</button>\n<ui-popover #loadingPopover ariaLabel="Loading account details" [loading]="true" />`, ts: exampleTypeScript },
  modalPopover: { html: `<button #trigger type="button" (click)="modalPopover.toggle($event, trigger)">Modal Popover</button>
<ui-popover #modalPopover ariaLabel="Guided action" [showBackdrop]="true" [closeOnOutsideClick]="false">
  <div class="popover-content">
    <strong>Guided action</strong>
    <span>Complete or close this focused workflow.</span>
    <button type="button" (click)="modalPopover.hide()">Close</button>
  </div>
</ui-popover>`, ts: exampleTypeScript },
  detailsDrawer: { html: `<ui-button label="Details Drawer" (onClick)="openDrawer('Details')" />
<ui-drawer header="Account Details" [(open)]="detailsDrawerOpen" [resizable]="true">
  <dl><dt>Owner</dt><dd>Platform Operations</dd><dt>Status</dt><dd>Active</dd></dl>
</ui-drawer>`, ts: exampleTypeScript },
  filtersDrawer: { html: `<ui-button label="Filters" (onClick)="openDrawer('Filters')" />
<ui-drawer header="Filters" [(open)]="filtersDrawerOpen" position="left">
  <label><input type="checkbox" checked /> Active records</label>
  <label><input type="checkbox" /> Pending approval</label>
</ui-drawer>`, ts: exampleTypeScript },
  activityDrawer: { html: `<ui-button label="Activity" (onClick)="openDrawer('Activity')" />
<ui-drawer header="Recent Activity" [(open)]="activityDrawerOpen" position="bottom" [modal]="false">
  <ol><li>Record approved by Finance</li><li>SLA rule changed by Operations</li></ol>
</ui-drawer>`, ts: exampleTypeScript },
  overlays1: { html: `<div class="example-preview example-preview--wrap">
              <ui-menu
                ariaLabel="Record actions"
                [items]="menuItems"
                (itemSelected)="onMenuItemSelected($event)"
              />
            </div>`, ts: exampleTypeScript },
  overlays2: { ts: exampleTypeScript },
  overlays2Item1: { html: `<ui-menu
                ariaLabel="More actions"
                [items]="menuItems"
                [popup]="true"
                triggerLabel="Open Menu"
                triggerIcon="ellipsis-v"
                [triggerOutlined]="true"
                (show)="menuStatus.set('More actions opened')"
                (hide)="onMenuHide('More actions')"
                (itemSelected)="onMenuItemSelected($event)"
              />` },
  overlays2Item2: { html: `<ui-menu
                ariaLabel="Danger actions"
                [items]="dangerMenuItems"
                [popup]="true"
                triggerIcon="trash"
                triggerVariant="danger"
                triggerAriaLabel="Open danger actions"
                (show)="menuStatus.set('Danger actions opened')"
                (hide)="onMenuHide('Danger actions')"
                (itemSelected)="onMenuItemSelected($event)"
              />` },
  overlays2Item3: { html: `<ui-menu
                ariaLabel="Empty actions"
                [items]="emptyMenuItems"
                [popup]="true"
                triggerLabel="Empty Menu"
                triggerIcon="inbox"
                [triggerOutlined]="true"
                emptyMessage="No actions match this record"
                (show)="menuStatus.set('Empty actions opened')"
                (hide)="onMenuHide('Empty actions')"
              />` }
} as const;
