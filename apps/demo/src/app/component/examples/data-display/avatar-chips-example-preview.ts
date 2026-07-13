const exampleTypeScript = `export class AvatarChipsExamplesComponent {
  protected readonly selectedChip = signal(false);

  protected readonly showRemovableChip = signal(true);

  protected readonly lastChipAction = signal('waiting');

  protected readonly galleryIndex = signal(0);

  protected readonly compactGalleryIndex = signal(0);

  protected readonly lastGalleryAction = signal('ready');

  protected readonly lastCompactGalleryAction = signal('start boundary');

  protected readonly lastImageAction = signal('waiting');

  protected readonly productImage = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 640 360%22%3E%3Crect width=%22640%22 height=%22360%22 rx=%2224%22 fill=%22%23f8fafc%22/%3E%3Crect x=%2248%22 y=%2248%22 width=%22544%22 height=%22264%22 rx=%2218%22 fill=%22%23ffffff%22 stroke=%22%23cbd5e1%22/%3E%3Crect x=%2288%22 y=%2284%22 width=%22120%22 height=%2220%22 rx=%2210%22 fill=%22%230f172a%22/%3E%3Crect x=%2288%22 y=%22128%22 width=%2296%22 height=%22112%22 rx=%2214%22 fill=%22%232563eb%22/%3E%3Crect x=%22216%22 y=%22156%22 width=%2296%22 height=%2284%22 rx=%2214%22 fill=%22%2316a34a%22/%3E%3Crect x=%22344%22 y=%22108%22 width=%2296%22 height=%22132%22 rx=%2214%22 fill=%22%23f59e0b%22/%3E%3Crect x=%22472%22 y=%22140%22 width=%2280%22 height=%22100%22 rx=%2214%22 fill=%22%23dc2626%22/%3E%3Cpath d=%22M96 270 C180 218 220 270 292 230 S420 210 544 264%22 fill=%22none%22 stroke=%22%232563eb%22 stroke-width=%2210%22 stroke-linecap=%22round%22/%3E%3C/svg%3E';

  protected readonly portraitImage = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 400 400%22%3E%3Crect width=%22400%22 height=%22400%22 rx=%2232%22 fill=%22%23ecfeff%22/%3E%3Ccircle cx=%22200%22 cy=%22148%22 r=%2270%22 fill=%22%230e7490%22/%3E%3Cpath d=%22M78 356c18-76 72-116 122-116s104 40 122 116%22 fill=%22%230e7490%22 opacity=%22.9%22/%3E%3Ccircle cx=%22178%22 cy=%22142%22 r=%228%22 fill=%22%23fff%22/%3E%3Ccircle cx=%22222%22 cy=%22142%22 r=%228%22 fill=%22%23fff%22/%3E%3Cpath d=%22M176 176c16 14 34 14 50 0%22 fill=%22none%22 stroke=%22%23fff%22 stroke-width=%228%22 stroke-linecap=%22round%22/%3E%3C/svg%3E';

  protected readonly workflowImage = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 640 360%22%3E%3Crect width=%22640%22 height=%22360%22 rx=%2224%22 fill=%22%23f8fafc%22/%3E%3Crect x=%2254%22 y=%2276%22 width=%22140%22 height=%2290%22 rx=%2216%22 fill=%22%23ffffff%22 stroke=%22%23cbd5e1%22/%3E%3Crect x=%22250%22 y=%2252%22 width=%22140%22 height=%2290%22 rx=%2216%22 fill=%22%23ffffff%22 stroke=%22%232563eb%22 stroke-width=%224%22/%3E%3Crect x=%22446%22 y=%2276%22 width=%22140%22 height=%2290%22 rx=%2216%22 fill=%22%23ffffff%22 stroke=%22%23cbd5e1%22/%3E%3Cpath d=%22M194 121h56M390 97h56M124 166v72h392v-72%22 fill=%22none%22 stroke=%22%232563eb%22 stroke-width=%228%22 stroke-linecap=%22round%22/%3E%3Crect x=%2290%22 y=%22108%22 width=%2268%22 height=%2216%22 rx=%228%22 fill=%22%230f172a%22/%3E%3Crect x=%22286%22 y=%2284%22 width=%2268%22 height=%2216%22 rx=%228%22 fill=%22%230f172a%22/%3E%3Crect x=%22482%22 y=%22108%22 width=%2268%22 height=%2216%22 rx=%228%22 fill=%22%230f172a%22/%3E%3Ccircle cx=%22124%22 cy=%22238%22 r=%2220%22 fill=%22%2316a34a%22/%3E%3Ccircle cx=%22320%22 cy=%22238%22 r=%2220%22 fill=%22%23f59e0b%22/%3E%3Ccircle cx=%22516%22 cy=%22238%22 r=%2220%22 fill=%22%23dc2626%22/%3E%3C/svg%3E';

  protected readonly insightsImage = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 640 360%22%3E%3Crect width=%22640%22 height=%22360%22 rx=%2224%22 fill=%22%23f8fafc%22/%3E%3Crect x=%2252%22 y=%2252%22 width=%22236%22 height=%22256%22 rx=%2218%22 fill=%22%23ffffff%22 stroke=%22%23cbd5e1%22/%3E%3Crect x=%22320%22 y=%2252%22 width=%22268%22 height=%22108%22 rx=%2218%22 fill=%22%23ffffff%22 stroke=%22%23cbd5e1%22/%3E%3Crect x=%22320%22 y=%22200%22 width=%22268%22 height=%22108%22 rx=%2218%22 fill=%22%23ffffff%22 stroke=%22%23cbd5e1%22/%3E%3Cpath d=%22M92 248c40-88 70-46 100-104 22-42 42-30 64-62%22 fill=%22none%22 stroke=%22%232563eb%22 stroke-width=%2210%22 stroke-linecap=%22round%22/%3E%3Crect x=%22356%22 y=%2290%22 width=%22184%22 height=%2218%22 rx=%229%22 fill=%22%230f172a%22/%3E%3Crect x=%22356%22 y=%22120%22 width=%22122%22 height=%2214%22 rx=%227%22 fill=%22%23cbd5e1%22/%3E%3Crect x=%22356%22 y=%22238%22 width=%22184%22 height=%2218%22 rx=%229%22 fill=%22%230f172a%22/%3E%3Crect x=%22356%22 y=%22268%22 width=%22142%22 height=%2214%22 rx=%227%22 fill=%22%23cbd5e1%22/%3E%3C/svg%3E';

  protected readonly avatarImage = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 64 64%22%3E%3Crect width=%2264%22 height=%2264%22 rx=%2232%22 fill=%22%232563eb%22/%3E%3Ccircle cx=%2232%22 cy=%2225%22 r=%2211%22 fill=%22%23fff%22 opacity=%22.95%22/%3E%3Cpath d=%22M14 56c3-12 12-18 18-18s15 6 18 18%22 fill=%22%23fff%22 opacity=%22.95%22/%3E%3C/svg%3E';

  protected readonly galleryItems: GalleryItem[] = [
      { src: this.productImage, title: 'Analytics dashboard', description: 'Primary dashboard preview with metric cards.', alt: 'Analytics dashboard gallery preview' },
      { src: this.workflowImage, title: 'Workflow map', description: 'Operational flow with review checkpoints.', alt: 'Workflow map gallery preview' },
      { src: this.insightsImage, title: 'Insights report', description: 'Trend and summary panels for executive review.', alt: 'Insights report gallery preview' },
      { src: this.portraitImage, title: 'Profile artwork', description: 'Identity media using contain object fit.', alt: 'Profile artwork gallery preview' }
    ];

  protected readonly emptyGalleryItems: GalleryItem[] = [];

  protected isActive(section: string): boolean {
      return this.routeSection === section || this.routeSection === 'all';
    }

  protected removeChip(): void {
      this.showRemovableChip.set(false);
      this.lastChipAction.set('Removable chip removed');
    }

  private normalizeSection(path: string | undefined): string {
      const leaf = path?.split('/').pop();
      return leaf === 'chip' ? 'chips' : leaf ?? 'all';
    }
}`;

export const UIAvatarChipsExampleTemplate = {
  removableChip: { html: `<ui-chip label="Removable" severity="danger" [removable]="true" (remove)="removeChip()" />`, ts: exampleTypeScript },
  avatarChips1: { ts: exampleTypeScript },
  avatarChips2: { html: `<ui-image
              [src]="productImage"
              alt="Analytics dashboard preview"
              caption="Preview enabled"
              width="100%"
              height="11rem"
              borderRadius="0.5rem"
              [preview]="true"
              previewAriaLabel="Open analytics dashboard preview"
              (onLoad)="lastImageAction.set('Preview image loaded')"
              (onPreviewShow)="lastImageAction.set('Preview opened')"
              (onPreviewHide)="lastImageAction.set('Preview closed')"
            />`, ts: exampleTypeScript },
  avatarChips3: { html: `<ui-image
              [src]="portraitImage"
              alt="Profile card artwork"
              caption="Contain fit"
              width="100%"
              height="11rem"
              objectFit="contain"
              borderRadius="0.5rem"
              (onLoad)="lastImageAction.set('Contain image loaded')"
            />`, ts: exampleTypeScript },
  avatarChips4: { html: `<ui-image
              src=""
              alt="Missing product"
              width="100%"
              height="11rem"
              errorMessage="Product image unavailable"
              errorLabel="Product image failed to load"
              (onError)="lastImageAction.set('Missing image fallback shown')"
            />`, ts: exampleTypeScript },
  avatarChips5: { html: `<ui-image
              [src]="productImage"
              alt="Loading image preview"
              width="100%"
              height="11rem"
              [loading]="true"
              loadingLabel="Loading product image"
            />`, ts: exampleTypeScript },
  avatarChips6: { html: `<ui-image
              [src]="workflowImage"
              alt="Disabled workflow preview"
              caption="Disabled preview"
              width="100%"
              height="11rem"
              borderRadius="0.5rem"
              [preview]="true"
              [disabled]="true"
              previewAriaLabel="Disabled workflow preview"
              (onLoad)="lastImageAction.set('Disabled preview image loaded')"
            />`, ts: exampleTypeScript },
  avatarChips7: { html: `<ui-gallery
              ariaLabel="Product media gallery"
              [(activeIndex)]="galleryIndex"
              [items]="galleryItems"
              height="20rem"
              thumbnailHeight="4rem"
              (navigate)="lastGalleryAction.set($event.direction + ' to ' + ($event.index + 1))"
              (select)="lastGalleryAction.set('selected ' + ($event.index + 1))"
              (previewShow)="lastGalleryAction.set('preview ' + ($event.title || 'image'))"
              (previewHide)="lastGalleryAction.set('preview closed')"
            />
            <div class="example-preview example-preview--wrap">
              <span class="docs-status-chip">Gallery: item {{ galleryIndex() + 1 }} of {{ galleryItems.length }}</span>
              <span class="docs-status-chip">Gallery event: {{ lastGalleryAction() }}</span>
            </div>`, ts: exampleTypeScript },
  avatarChips8: { html: `<ui-gallery
              ariaLabel="Non-circular report gallery"
              [(activeIndex)]="compactGalleryIndex"
              [items]="galleryItems"
              height="12rem"
              objectFit="contain"
              [showThumbnails]="false"
              [showItemDetails]="false"
              [circular]="false"
              [preview]="false"
              (navigate)="lastCompactGalleryAction.set($event.direction + ' to ' + ($event.index + 1))"
              (select)="lastCompactGalleryAction.set('selected ' + ($event.index + 1))"
            />
            <div class="example-preview example-preview--wrap">
              <span class="docs-status-chip">Compact: item {{ compactGalleryIndex() + 1 }}</span>
              <span class="docs-status-chip">Compact event: {{ lastCompactGalleryAction() }}</span>
            </div>`, ts: exampleTypeScript },
  avatarChips9: { html: `<ui-gallery
              ariaLabel="Disabled gallery"
              [items]="galleryItems"
              height="12rem"
              [disabled]="true"
              [showThumbnails]="false"
              [showItemDetails]="false"
            />`, ts: exampleTypeScript },
  avatarChips10: { html: `<ui-gallery
              ariaLabel="Loading gallery"
              [items]="galleryItems"
              height="12rem"
              [loading]="true"
              loadingMessage="Loading gallery assets"
            />`, ts: exampleTypeScript },
  avatarChips11: { html: `<ui-gallery
              ariaLabel="Empty gallery"
              [items]="emptyGalleryItems"
              height="12rem"
              emptyMessage="No gallery assets uploaded"
            />`, ts: exampleTypeScript },
  avatarChips12: { html: `<div class="example-preview example-preview--wrap">
            <ui-avatar label="SM" size="small" ariaLabel="Small user avatar" />
            <ui-avatar label="MS" />
            <ui-avatar label="AD" size="large" />
            <ui-avatar icon="user" shape="square" size="xlarge" ariaLabel="User icon avatar" />
            <ui-avatar label="AL" badge="4" badgeSeverity="success" badgeAriaLabel="4 notifications" />
            <ui-avatar [image]="avatarImage" alt="Alex Morgan" badgeIcon="check" badgeSeverity="info" badgeAriaLabel="verified profile" />
            <ui-avatar image="" fallbackLabel="FB" alt="Fallback avatar" shape="square" />
            <ui-avatar [loading]="true" label="LD" ariaLabel="Loading avatar" />
          </div>`, ts: exampleTypeScript },
  avatarChips13: { html: `<div class="example-preview example-preview--wrap">
            <ui-chip label="Primary" size="small" />
            <ui-chip label="Success" severity="success" />
            <ui-chip label="Warning" severity="warn" icon="exclamation-triangle" />
            <ui-chip label="Large info" severity="info" size="large" icon="info-circle" />
            <ui-chip
              label="Selectable"
              [selectable]="true"
              [(selected)]="selectedChip"
              (selectionChange)="lastChipAction.set($event ? 'Selectable chip selected' : 'Selectable chip cleared')"
            />
            @if (showRemovableChip()) {
              <ui-chip label="Removable" severity="danger" [removable]="true" (remove)="removeChip()" />
            }
            <ui-chip label="Very long enterprise workflow status chip that truncates safely" severity="secondary" />
            <ui-chip label="Disabled" severity="secondary" [disabled]="true" [removable]="true" />
          </div>
          <div class="example-preview example-preview--wrap">
            <span class="docs-status-chip">Selectable chip: {{ selectedChip() ? 'selected' : 'not selected' }}</span>
            <span class="docs-status-chip">Chip event: {{ lastChipAction() }}</span>
          </div>`, ts: exampleTypeScript },
  avatarChips12Item1: { html: `<ui-avatar label="SM" size="small" ariaLabel="Small user avatar" />` },
  avatarChips12Item2: { html: `<ui-avatar label="MS" />` },
  avatarChips12Item3: { html: `<ui-avatar label="AD" size="large" />` },
  avatarChips12Item4: { html: `<ui-avatar icon="user" shape="square" size="xlarge" ariaLabel="User icon avatar" />` },
  avatarChips12Item5: { html: `<ui-avatar label="AL" badge="4" badgeSeverity="success" badgeAriaLabel="4 notifications" />` },
  avatarChips12Item6: { html: `<ui-avatar [image]="avatarImage" alt="Alex Morgan" badgeIcon="check" badgeSeverity="info" badgeAriaLabel="verified profile" />` },
  avatarChips12Item7: { html: `<ui-avatar image="" fallbackLabel="FB" alt="Fallback avatar" shape="square" />` },
  avatarChips12Item8: { html: `<ui-avatar [loading]="true" label="LD" ariaLabel="Loading avatar" />` },
  avatarChips1Item1: { html: `<ui-icon name="search" label="Search" size="small" tone="muted" />` },
  avatarChips1Item2: { html: `<ui-icon name="calendar" label="Calendar" />` },
  avatarChips1Item3: { html: `<ui-icon name="check" label="Approved" size="large" tone="success" />` },
  avatarChips1Item4: { html: `<ui-icon name="alert" label="Warning" size="xlarge" tone="warn" />` },
  avatarChips1Item5: { html: `<ui-icon name="close" label="Disabled close" tone="danger" [disabled]="true" />` },
  avatarChips1Item6: { html: `<ui-icon name="chevron-down" [decorative]="true" />` },
  avatarChips1Item7: { html: `<ui-icon name="user" label="Loading user icon" [loading]="true" size="large" />` },
  avatarChips13Item1: { html: `<ui-chip label="Primary" size="small" />` },
  avatarChips13Item2: { html: `<ui-chip label="Success" severity="success" />` },
  avatarChips13Item3: { html: `<ui-chip label="Warning" severity="warn" icon="exclamation-triangle" />` },
  avatarChips13Item4: { html: `<ui-chip label="Large info" severity="info" size="large" icon="info-circle" />` },
  avatarChips13Item5: { html: `<ui-chip
              label="Selectable"
              [selectable]="true"
              [(selected)]="selectedChip"
              (selectionChange)="lastChipAction.set($event ? 'Selectable chip selected' : 'Selectable chip cleared')"
            />` },
  avatarChips13Item6: { html: `<ui-chip label="Very long enterprise workflow status chip that truncates safely" severity="secondary" />` },
  avatarChips13Item7: { html: `<ui-chip label="Disabled" severity="secondary" [disabled]="true" [removable]="true" />` }
} as const;
