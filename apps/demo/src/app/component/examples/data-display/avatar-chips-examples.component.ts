import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { UiAvatarComponent } from '@vertexng/design-system/material/data-display/ui-avatar/ui-avatar.component';
import { UiChipComponent } from '@vertexng/design-system/material/data-display/ui-chip/ui-chip.component';
import { GalleryItem, UiGalleryComponent } from '@vertexng/design-system/material/data-display/ui-gallery/ui-gallery.component';
import { UiIconComponent } from '@vertexng/design-system/material/data-display/ui-icon/ui-icon.component';
import { UiImageComponent } from '@vertexng/design-system/material/data-display/ui-image/ui-image.component';
import { DocsPageComponent, DocsPageSection } from '../docs-page/docs-page.component';
import { ExamplePreviewComponent } from '../shared/example-preview.component';
import { ExamplesLayoutComponent } from '../shared/examples-layout.component';
import { UIAvatarChipsExampleTemplate } from './avatar-chips-example-preview';

@Component({
  selector: 'app-avatar-chips-examples',
  standalone: true,
  imports: [DocsPageComponent, UiAvatarComponent, UiChipComponent, UiGalleryComponent, UiIconComponent, UiImageComponent, ExamplePreviewComponent, ExamplesLayoutComponent],
  template: `
    <app-docs-page
      kicker="Data Display"
      [title]="pageTitle()"
      [description]="pageDescription()"
      [sections]="sections()"
    >
      @if (isActive('icon')) {
      <app-examples-layout
        id="icon"
        kicker="Examples"
        title="Icon"
        description="Registry-backed icons with semantic labels, size tokens, tones, and loading states."
      >
                <app-example-preview title="Search" description="Registry-backed icons with semantic labels, size tokens, tones, and loading states." [htmlCode]="examples.avatarChips1Item1.html" [tsCode]="examples.avatarChips1.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-icon name="search" label="Search" size="small" tone="muted" />
          </div>
        </app-example-preview>

        <app-example-preview title="Calendar" description="Registry-backed icons with semantic labels, size tokens, tones, and loading states." [htmlCode]="examples.avatarChips1Item2.html" [tsCode]="examples.avatarChips1.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-icon name="calendar" label="Calendar" />
          </div>
        </app-example-preview>

        <app-example-preview title="Approved" description="Registry-backed icons with semantic labels, size tokens, tones, and loading states." [htmlCode]="examples.avatarChips1Item3.html" [tsCode]="examples.avatarChips1.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-icon name="check" label="Approved" size="large" tone="success" />
          </div>
        </app-example-preview>

        <app-example-preview title="Warning" description="Registry-backed icons with semantic labels, size tokens, tones, and loading states." [htmlCode]="examples.avatarChips1Item4.html" [tsCode]="examples.avatarChips1.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-icon name="alert" label="Warning" size="xlarge" tone="warn" />
          </div>
        </app-example-preview>

        <app-example-preview title="Disabled close" description="Registry-backed icons with semantic labels, size tokens, tones, and loading states." [htmlCode]="examples.avatarChips1Item5.html" [tsCode]="examples.avatarChips1.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-icon name="close" label="Disabled close" tone="danger" [disabled]="true" />
          </div>
        </app-example-preview>

        <app-example-preview title="Icon 6" description="Registry-backed icons with semantic labels, size tokens, tones, and loading states." [htmlCode]="examples.avatarChips1Item6.html" [tsCode]="examples.avatarChips1.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-icon name="chevron-down" [decorative]="true" />
          </div>
        </app-example-preview>

        <app-example-preview title="Loading user icon" description="Registry-backed icons with semantic labels, size tokens, tones, and loading states." [htmlCode]="examples.avatarChips1Item7.html" [tsCode]="examples.avatarChips1.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-icon name="user" label="Loading user icon" [loading]="true" size="large" />
          </div>
        </app-example-preview>
      </app-examples-layout>
      }

      @if (isActive('image')) {
      <app-examples-layout
        id="image"
        kicker="Examples"
        title="Image"
        description="Responsive media with preview affordance, loading skeleton, caption, and error fallback."
      >
        <div class="example-preview example-preview--wrap">
          <span class="docs-status-chip">Image event: {{ lastImageAction() }}</span>
        </div>
        <div class="example-grid">
          <app-example-preview title="Image" description="Responsive media with preview affordance, loading skeleton, caption, and error fallback." [htmlCode]="examples.avatarChips2.html" [tsCode]="examples.avatarChips2.ts">
          <div preview>
            <ui-image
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
            />

          </div>
        </app-example-preview>
          <app-example-preview title="Image" description="Responsive media with preview affordance, loading skeleton, caption, and error fallback." [htmlCode]="examples.avatarChips3.html" [tsCode]="examples.avatarChips3.ts">
          <div preview>
            <ui-image
              [src]="portraitImage"
              alt="Profile card artwork"
              caption="Contain fit"
              width="100%"
              height="11rem"
              objectFit="contain"
              borderRadius="0.5rem"
              (onLoad)="lastImageAction.set('Contain image loaded')"
            />

          </div>
        </app-example-preview>
          <app-example-preview title="Image" description="Responsive media with preview affordance, loading skeleton, caption, and error fallback." [htmlCode]="examples.avatarChips4.html" [tsCode]="examples.avatarChips4.ts">
          <div preview>
            <ui-image
              src=""
              alt="Missing product"
              width="100%"
              height="11rem"
              errorMessage="Product image unavailable"
              errorLabel="Product image failed to load"
              (onError)="lastImageAction.set('Missing image fallback shown')"
            />

          </div>
        </app-example-preview>
          <app-example-preview title="Image" description="Responsive media with preview affordance, loading skeleton, caption, and error fallback." [htmlCode]="examples.avatarChips5.html" [tsCode]="examples.avatarChips5.ts">
          <div preview>
            <ui-image
              [src]="productImage"
              alt="Loading image preview"
              width="100%"
              height="11rem"
              [loading]="true"
              loadingLabel="Loading product image"
            />

          </div>
        </app-example-preview>
          <app-example-preview title="Image" description="Responsive media with preview affordance, loading skeleton, caption, and error fallback." [htmlCode]="examples.avatarChips6.html" [tsCode]="examples.avatarChips6.ts">
          <div preview>
            <ui-image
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
            />

          </div>
        </app-example-preview>
        </div>
      </app-examples-layout>
      }

      @if (isActive('gallery')) {
      <app-examples-layout
        id="gallery"
        kicker="Examples"
        title="Gallery"
        description="Carousel-style media browsing with thumbnails, indicators, keyboard navigation, preview, and empty state."
      >
        <div class="example-grid">
          <app-example-preview title="Gallery" description="Carousel-style media browsing with thumbnails, indicators, keyboard navigation, preview, and empty state." [htmlCode]="examples.avatarChips7.html" [tsCode]="examples.avatarChips7.ts">
          <div preview>
            <ui-gallery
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
            </div>

          </div>
        </app-example-preview>
          <app-example-preview title="Gallery" description="Carousel-style media browsing with thumbnails, indicators, keyboard navigation, preview, and empty state." [htmlCode]="examples.avatarChips8.html" [tsCode]="examples.avatarChips8.ts">
          <div preview>
            <ui-gallery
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
            </div>

          </div>
        </app-example-preview>
          <app-example-preview title="Gallery" description="Carousel-style media browsing with thumbnails, indicators, keyboard navigation, preview, and empty state." [htmlCode]="examples.avatarChips9.html" [tsCode]="examples.avatarChips9.ts">
          <div preview>
            <ui-gallery
              ariaLabel="Disabled gallery"
              [items]="galleryItems"
              height="12rem"
              [disabled]="true"
              [showThumbnails]="false"
              [showItemDetails]="false"
            />

          </div>
        </app-example-preview>
          <app-example-preview title="Gallery" description="Carousel-style media browsing with thumbnails, indicators, keyboard navigation, preview, and empty state." [htmlCode]="examples.avatarChips10.html" [tsCode]="examples.avatarChips10.ts">
          <div preview>
            <ui-gallery
              ariaLabel="Loading gallery"
              [items]="galleryItems"
              height="12rem"
              [loading]="true"
              loadingMessage="Loading gallery assets"
            />

          </div>
        </app-example-preview>
          <app-example-preview title="Gallery" description="Carousel-style media browsing with thumbnails, indicators, keyboard navigation, preview, and empty state." [htmlCode]="examples.avatarChips11.html" [tsCode]="examples.avatarChips11.ts">
          <div preview>
            <ui-gallery
              ariaLabel="Empty gallery"
              [items]="emptyGalleryItems"
              height="12rem"
              emptyMessage="No gallery assets uploaded"
            />

          </div>
        </app-example-preview>
        </div>
      </app-examples-layout>
      }

      @if (isActive('avatar')) {
      <app-examples-layout
        id="avatar"
        kicker="Examples"
        title="Avatar"
        description="Fallback labels, icons, sizes, shapes, and badges."
      >
                <app-example-preview title="SM" description="Fallback labels, icons, sizes, shapes, and badges." [htmlCode]="examples.avatarChips12Item1.html" [tsCode]="examples.avatarChips12.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-avatar label="SM" size="small" ariaLabel="Small user avatar" />
          </div>
        </app-example-preview>

        <app-example-preview title="MS" description="Fallback labels, icons, sizes, shapes, and badges." [htmlCode]="examples.avatarChips12Item2.html" [tsCode]="examples.avatarChips12.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-avatar label="MS" />
          </div>
        </app-example-preview>

        <app-example-preview title="AD" description="Fallback labels, icons, sizes, shapes, and badges." [htmlCode]="examples.avatarChips12Item3.html" [tsCode]="examples.avatarChips12.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-avatar label="AD" size="large" />
          </div>
        </app-example-preview>

        <app-example-preview title="Avatar 4" description="Fallback labels, icons, sizes, shapes, and badges." [htmlCode]="examples.avatarChips12Item4.html" [tsCode]="examples.avatarChips12.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-avatar icon="user" shape="square" size="xlarge" ariaLabel="User icon avatar" />
          </div>
        </app-example-preview>

        <app-example-preview title="AL" description="Fallback labels, icons, sizes, shapes, and badges." [htmlCode]="examples.avatarChips12Item5.html" [tsCode]="examples.avatarChips12.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-avatar label="AL" badge="4" badgeSeverity="success" badgeAriaLabel="4 notifications" />
          </div>
        </app-example-preview>

        <app-example-preview title="Avatar 6" description="Fallback labels, icons, sizes, shapes, and badges." [htmlCode]="examples.avatarChips12Item6.html" [tsCode]="examples.avatarChips12.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-avatar [image]="avatarImage" alt="Alex Morgan" badgeIcon="check" badgeSeverity="info" badgeAriaLabel="verified profile" />
          </div>
        </app-example-preview>

        <app-example-preview title="Avatar 7" description="Fallback labels, icons, sizes, shapes, and badges." [htmlCode]="examples.avatarChips12Item7.html" [tsCode]="examples.avatarChips12.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-avatar image="" fallbackLabel="FB" alt="Fallback avatar" shape="square" />
          </div>
        </app-example-preview>

        <app-example-preview title="LD" description="Fallback labels, icons, sizes, shapes, and badges." [htmlCode]="examples.avatarChips12Item8.html" [tsCode]="examples.avatarChips12.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-avatar [loading]="true" label="LD" ariaLabel="Loading avatar" />
          </div>
        </app-example-preview>
      </app-examples-layout>
      }

      @if (isActive('chips')) {
      <app-examples-layout
        id="chips"
        kicker="Examples"
        title="Chips"
        description="Semantic tags with optional icons and remove affordances."
      >
        <div summary class="example-preview example-preview--wrap">
          <span class="docs-status-chip">Selectable chip: {{ selectedChip() ? 'selected' : 'not selected' }}</span>
          <span class="docs-status-chip">Chip event: {{ lastChipAction() }}</span>
        </div>
                <app-example-preview title="Primary" description="Semantic tags with optional icons and remove affordances." [htmlCode]="examples.avatarChips13Item1.html" [tsCode]="examples.avatarChips13.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-chip label="Primary" size="small" />
          </div>
        </app-example-preview>

        <app-example-preview title="Success" description="Semantic tags with optional icons and remove affordances." [htmlCode]="examples.avatarChips13Item2.html" [tsCode]="examples.avatarChips13.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-chip label="Success" severity="success" />
          </div>
        </app-example-preview>

        <app-example-preview title="Warning" description="Semantic tags with optional icons and remove affordances." [htmlCode]="examples.avatarChips13Item3.html" [tsCode]="examples.avatarChips13.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-chip label="Warning" severity="warn" icon="exclamation-triangle" />
          </div>
        </app-example-preview>

        <app-example-preview title="Large info" description="Semantic tags with optional icons and remove affordances." [htmlCode]="examples.avatarChips13Item4.html" [tsCode]="examples.avatarChips13.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-chip label="Large info" severity="info" size="large" icon="info-circle" />
          </div>
        </app-example-preview>

        <app-example-preview title="Selectable" description="Semantic tags with optional icons and remove affordances." [htmlCode]="examples.avatarChips13Item5.html" [tsCode]="examples.avatarChips13.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-chip
            label="Selectable"
            [selectable]="true"
            [(selected)]="selectedChip"
            (selectionChange)="lastChipAction.set($event ? 'Selectable chip selected' : 'Selectable chip cleared')"
            />
          </div>
        </app-example-preview>

        <app-example-preview title="Very long enterprise workflow status chip that truncates safely" description="Semantic tags with optional icons and remove affordances." [htmlCode]="examples.avatarChips13Item6.html" [tsCode]="examples.avatarChips13.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-chip label="Very long enterprise workflow status chip that truncates safely" severity="secondary" />
          </div>
        </app-example-preview>

        <app-example-preview title="Disabled" description="Semantic tags with optional icons and remove affordances." [htmlCode]="examples.avatarChips13Item7.html" [tsCode]="examples.avatarChips13.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-chip label="Disabled" severity="secondary" [disabled]="true" [removable]="true" />
          </div>
        </app-example-preview>
        @if (showRemovableChip()) {
        <app-example-preview title="Removable" description="Chip with a remove affordance." [htmlCode]="examples.removableChip.html" [tsCode]="examples.removableChip.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-chip label="Removable" severity="danger" [removable]="true" (remove)="removeChip()" />
          </div>
        </app-example-preview>
        }
      </app-examples-layout>
      }
    </app-docs-page>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AvatarChipsExamplesComponent {
  protected readonly examples = UIAvatarChipsExampleTemplate;

  private readonly route = inject(ActivatedRoute);
  private readonly routeSection = this.normalizeSection(this.route.snapshot.routeConfig?.path);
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

  private readonly allSections: DocsPageSection[] = [
    { id: 'icon', label: 'Icon' },
    { id: 'image', label: 'Image' },
    { id: 'gallery', label: 'Gallery' },
    { id: 'avatar', label: 'Avatar' },
    { id: 'chips', label: 'Chip' }
  ];

  protected readonly pageTitle = computed(() => this.allSections.find(section => section.id === this.routeSection)?.label ?? 'Media, Avatar & Chips');

  protected readonly pageDescription = computed(() => {
    const descriptions: Record<string, string> = {
      icon: 'Registry-backed icons with semantic labels, size tokens, tones, and loading states.',
      image: 'Responsive media with preview affordance, loading skeleton, caption, and error fallback.',
      gallery: 'Carousel-style media browsing with thumbnails, indicators, keyboard navigation, preview, and empty state.',
      avatar: 'Fallback labels, icons, sizes, shapes, and badges.',
      chips: 'Semantic tags with optional icons and remove affordances.'
    };

    return descriptions[this.routeSection] ?? 'Image, identity, and compact status primitives for dense workbench screens.';
  });

  protected readonly sections = computed<DocsPageSection[]>(() => this.allSections.filter(section => this.isActive(section.id)));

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
}
