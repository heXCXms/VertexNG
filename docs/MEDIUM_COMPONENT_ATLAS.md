# VertexNG Component Atlas: 60 Angular Signal Form Pages, Tested End to End

Angular component libraries often look complete in a catalog and become difficult the moment they meet a real application. A form field needs typed state. An overlay needs focus management. A table needs stable selection. A file upload needs previews, validation, progress, capture, and server-backed document models.

VertexNG is built around those integration points. It is an Angular 22 design system with standalone components, Angular Material behavior, Angular Signal Forms bindings, semantic themes, generated API documentation, and browser QA across every documented route.

The packages are available now:

```bash
npm install @vertexng/design-system@0.1.2 @vertexng/design-system-types@0.1.1
```

Load the semantic tokens once:

```css
@import '@vertexng/design-system/styles';
```

## What ships

- 60 dedicated documentation pages across forms, data display, feedback, navigation, layout, and overlays.
- 67 generated public API definitions.
- Light, Graphite, and Midnight themes using one semantic token contract.
- Standalone imports and tree-shakable Angular packaging.
- A 281 KB compressed component package, reduced by about 48% from the previous release.
- Desktop and mobile route checks, axe accessibility coverage, unit regressions, and visual baselines.

![VertexNG overview](media/components/overview.jpg)

## Signal Forms are the component contract

The wrappers receive Signal Forms fields directly. The application owns its model and validation rules; the control owns rendering, interaction, and accessible state.

```ts
import { Component, signal } from '@angular/core';
import { form, required } from '@angular/forms/signals';
import { UiInputComponent, UiSelectComponent } from '@vertexng/design-system';

@Component({
  standalone: true,
  imports: [UiInputComponent, UiSelectComponent],
  template: `
    <ui-input [control]="profileForm.fullName" label="Full name" />
    <ui-select
      [control]="profileForm.department"
      label="Department"
      [options]="departments"
    />
  `
})
export class ProfileEditorComponent {
  private readonly model = signal({ fullName: '', department: null as string | null });

  protected readonly profileForm = form(this.model, path => {
    required(path.fullName, { message: 'Full name is required' });
  });

  protected readonly departments = [
    { label: 'Engineering', value: 'engineering' },
    { label: 'Operations', value: 'operations' }
  ];
}
```

![Input documentation](media/components/forms-input.jpg)

## Form controls

Text, numeric, masked, phone, rich text, choice, selection, date, upload, color, filter, rating, and signature workflows share the same field-oriented API.

```html
<ui-input [control]="form.name" label="Name" />
<ui-input-number [control]="form.amount" label="Amount" />
<ui-password [control]="form.password" label="Password" />
<ui-otp [control]="form.code" [length]="6" />
<ui-phone-input [control]="form.phone" label="Mobile number" />
<ui-textarea [control]="form.notes" label="Notes" />
<ui-editor [control]="form.content" label="Content" />
<ui-checkbox [control]="form.active" label="Active" />
<ui-radio-group [control]="form.priority" [options]="priorities" />
<ui-toggle [control]="form.enabled" label="Enabled" />
<ui-slider [control]="form.score" [min]="0" [max]="100" />
<ui-rating [control]="form.rating" [max]="5" />
<ui-signature [control]="form.signature" />
<ui-key-filter [control]="form.reference" filter="alphanum" />
<ui-mask [control]="form.taxId" mask="000-00-0000" />
```

![Phone input documentation](media/components/forms-phone-input.jpg)

## Selection and date workflows

```html
<ui-select [control]="form.status" [options]="statuses" />
<ui-dropdown [control]="form.department" [options]="departments" />
<ui-multi-select [control]="form.reviewers" [options]="people" />
<ui-tree-select [control]="form.location" [nodes]="locations" />
<ui-autocomplete [control]="form.owner" [suggestions]="owners" />
<ui-select-search [control]="form.scope" [options]="scopes" />
<ui-segmented-control [control]="form.view" [options]="views" />
<ui-transfer-list [control]="form.members" [options]="people" />
<ui-datepicker [control]="form.dueDate" label="Due date" />
<ui-date-range [control]="form.period" label="Reporting period" />
<ui-date-time-range [control]="form.window" label="Maintenance window" />
<ui-time-picker [control]="form.startTime" label="Start time" />
```

![Date range documentation](media/components/forms-date-range.jpg)

## File upload and document workflows

The upload control handles drag and drop, browse and camera capture, HEIC selection, image editing, object URLs, base64 output, auto-upload, progress, and server document records without switching back to `FormControl`.

```html
<ui-file-upload
  [control]="documentsForm.files"
  label="Project documents"
  accept="image/*,.pdf,.heic,.heif"
  [multiple]="true"
  [maxFiles]="4"
  [maxFileSize]="2000000"
  [captureEnabled]="true"
  [imageEditorEnabled]="true"
  [autoUpload]="true"
  uploadPath="/api/documents"
  deletePath="/api/documents/:id"
/>
```

![File upload documentation](media/components/forms-file-upload.jpg)

## Config-driven enterprise filters

The filter surface composes VertexNG controls rather than creating another parallel set of inputs.

```html
<ui-filter
  [fields]="filterFields"
  [control]="filterForm"
  submitLabel="Apply filters"
  (submitted)="loadRecords($event)"
  (reset)="loadRecords({})"
/>
```

```ts
protected readonly filterFields = [
  { key: 'query', type: 'search', label: 'Search records' },
  { key: 'status', type: 'select', label: 'Status', options: this.statuses },
  { key: 'owner', type: 'autocomplete', label: 'Owner', options: this.owners },
  { key: 'period', type: 'date-range', label: 'Created period' },
  { key: 'active', type: 'checkbox', label: 'Active only' }
] as const;
```

![Filter documentation](media/components/forms-filter.jpg)

## Data display

```html
<ui-table [rows]="records" [columns]="columns" [selectable]="true" />
<ui-virtual-scroller [items]="records" [itemSize]="44" />
<ui-tree [nodes]="organization" [selectable]="true" />
<ui-list [items]="activity" />
<ui-image [src]="profile.photo" alt="Profile" />
<ui-gallery [items]="attachments" />
<ui-avatar name="Aarav Shah" [src]="profile.photo" />
<ui-chip label="Pending review" removable />
<ui-badge value="12" severity="danger" />
<ui-empty-state title="No records" description="Try another filter." />
<ui-icon name="search" />
```

![Table documentation](media/components/data-display-table.jpg)

## Feedback

```html
<ui-toast position="top-right" />
<ui-message severity="error">The record could not be saved.</ui-message>
<ui-inline-banner severity="info" title="Maintenance window" />
<ui-progress-bar [value]="uploadProgress()" />
<ui-spinner label="Loading records" />
<ui-skeleton width="12rem" height="1rem" />
<ui-loading-overlay [visible]="loading()" label="Refreshing data" />
```

```ts
private readonly toast = inject(UiToastService);

save(): void {
  this.toast.add({ severity: 'success', summary: 'Saved', detail: 'Profile updated.' });
}
```

![Toast documentation](media/components/feedback-toast.jpg)

## Actions, layout, and navigation

```html
<ui-button label="Save" icon="check" (onClick)="save()" />
<ui-split-button label="Export" [items]="exportActions" />
<ui-card title="Account summary">...</ui-card>
<ui-accordion [items]="sections" />
<ui-divider />
<ui-splitter><ui-splitter-panel>...</ui-splitter-panel></ui-splitter>
<ui-stepper [steps]="steps" [activeStep]="activeStep()" />
<ui-tabs [tabs]="tabs" [activeTab]="activeTab()" />
<ui-breadcrumb [items]="breadcrumbs" />
<ui-paginator [length]="240" [pageSize]="25" />
```

![Paginator documentation](media/components/navigation-paginator.jpg)

## Overlays

```html
<ui-dialog [visible]="dialogOpen()" title="Review request">...</ui-dialog>
<ui-confirm [visible]="confirmOpen()" message="Delete this record?" />
<ui-drawer [visible]="drawerOpen()" position="right">...</ui-drawer>
<ui-menu [items]="actions" [popup]="true" />
<ui-popover [visible]="detailsOpen()">...</ui-popover>
<button uiTooltip="Open account details">Details</button>
```

![Dialog documentation](media/components/overlays-dialog.jpg)

## Documentation is part of the release contract

Every component route must have:

1. At least one interactive example.
2. A Code action with useful HTML and TypeScript.
3. No placeholder snippets.
4. A generated API table with at least one public member.
5. No horizontal overflow at desktop or mobile widths.

The Playwright contract discovers routes from the live navigation, so a newly documented component enters the QA matrix automatically.

```ts
for (const route of documentedRoutes) {
  await page.goto(route);
  await expect(page.locator('app-example-preview')).not.toHaveCount(0);
  await expect(page.locator('app-api-docs tbody tr')).not.toHaveCount(0);
  await expectNoHorizontalOverflow(page, route);
}
```

## Release evidence

- 60 documentation routes validated at desktop and mobile widths.
- 67 public API definitions verified against generated metadata.
- 11 focused unit regressions passing.
- All routes passing axe in Midnight; priority routes passing in Light, Graphite, and Midnight.
- Priority visual baselines passing on desktop and mobile.
- `@vertexng/design-system@0.1.2`: 281 KB compressed, 2.1 MB unpacked.
- `@vertexng/design-system-types@0.1.1`: 4.9 KB compressed.

The complete screenshot catalog is maintained in `docs/COMPONENT_GALLERY.md`, and every image is reproducible with:

```bash
npm run docs:capture
```

VertexNG is deliberately not a replacement rendering engine. It is a typed Angular application layer over proven Material behavior, with consistent Signal Forms contracts and the QA needed to use those contracts across a large product.

## Complete visual atlas

The following gallery covers every documentation route in the current release.

### Actions and forms

![Button](media/components/actions-button.jpg)
![Split Button](media/components/actions-split-button.jpg)
![Input](media/components/forms-input.jpg)
![Key Filter](media/components/forms-key-filter.jpg)
![Input Mask](media/components/forms-mask.jpg)
![Phone Input](media/components/forms-phone-input.jpg)
![OTP](media/components/forms-otp.jpg)
![Number](media/components/forms-number.jpg)
![Password](media/components/forms-password.jpg)
![Select](media/components/forms-select.jpg)
![Dropdown](media/components/forms-dropdown.jpg)
![Multi Select](media/components/forms-multi-select.jpg)
![Tree Select](media/components/forms-tree-select.jpg)
![Autocomplete](media/components/forms-autocomplete.jpg)
![Checkbox](media/components/forms-checkbox.jpg)
![Radio](media/components/forms-radio.jpg)
![Toggle](media/components/forms-toggle.jpg)
![Slider](media/components/forms-slider.jpg)
![Datepicker](media/components/forms-datepicker.jpg)
![Date Range](media/components/forms-date-range.jpg)
![Color Picker](media/components/forms-color-picker.jpg)
![Select Search](media/components/forms-select-search.jpg)
![Time Picker](media/components/forms-time-picker.jpg)
![Textarea](media/components/forms-textarea.jpg)
![Editor](media/components/forms-editor.jpg)
![File Upload](media/components/forms-file-upload.jpg)
![Filter](media/components/forms-filter.jpg)
![Segmented Control](media/components/forms-segmented-control.jpg)
![Rating](media/components/forms-rating.jpg)
![Signature](media/components/forms-signature.jpg)
![Date Time Range](media/components/forms-date-time-range.jpg)
![Transfer List](media/components/forms-transfer-list.jpg)

### Data display

![Icon](media/components/data-display-icon.jpg)
![Image](media/components/data-display-image.jpg)
![Gallery](media/components/data-display-gallery.jpg)
![Avatar](media/components/data-display-avatar.jpg)
![Chip](media/components/data-display-chip.jpg)
![Table](media/components/data-display-table.jpg)
![Badge](media/components/data-display-badge.jpg)
![Empty State](media/components/data-display-empty-state.jpg)
![List](media/components/data-display-list.jpg)
![Tree](media/components/data-display-tree.jpg)

### Feedback

![Message](media/components/feedback-message.jpg)
![Toast](media/components/feedback-toast.jpg)
![Progress Bar](media/components/feedback-progress-bar.jpg)
![Skeleton](media/components/feedback-skeleton.jpg)
![Spinner](media/components/feedback-spinner.jpg)
![Loading Overlay](media/components/feedback-loading-overlay.jpg)
![Inline Banner](media/components/feedback-inline-banner.jpg)

### Navigation and layout

![Breadcrumb](media/components/navigation-breadcrumb.jpg)
![Paginator](media/components/navigation-paginator.jpg)
![Layout](media/components/layout-structure.jpg)
![Accordion](media/components/layout-accordion.jpg)

### Overlays

![Menu](media/components/overlays-menu.jpg)
![Dialog](media/components/overlays-dialog.jpg)
![Popover](media/components/overlays-popover.jpg)
![Drawer](media/components/overlays-drawer.jpg)
![Tooltip](media/components/overlays-tooltip.jpg)
![Confirm](media/components/overlays-confirm.jpg)
