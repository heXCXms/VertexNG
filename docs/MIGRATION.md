# Migration Guide

## Reactive Forms to Signal Forms

Replace `FormControl<T>` inputs with a typed signal model and `form()` field:

```ts
readonly model = signal({ name: '', status: null as string | null });
readonly fields = form(this.model);
```

```html
<ui-input [control]="fields.name" label="Name" />
<ui-select [control]="fields.status" [options]="statusOptions" label="Status" />
```

Validation, disabled, readonly, touched, and dirty state are read from the field. Do not mirror the field value in a second component signal.

## PrimeNG Replacement

| PrimeNG | VertexNG |
| --- | --- |
| `pInputText` | `ui-input` |
| `p-select` / `p-dropdown` | `ui-select` / `ui-dropdown` |
| `p-multiSelect` | `ui-multi-select` |
| `p-autoComplete` | `ui-autocomplete` |
| `p-datepicker` | `ui-datepicker` / `ui-date-range` |
| `p-table` | `ui-table` |
| `p-fileUpload` | `ui-file-upload` |
| `p-toast` / `MessageService` | `ui-toast` / `UiToastService` |
| `p-dialog` | `ui-dialog` / `ui-confirm` |

Toast migration keeps the familiar `add`, `addAll`, and `clear` methods. Place one `ui-toast` in the application layout and move headless message markup into its `#headless` template.

## Alex Frontend Compatibility

Use `DesignSystem.toAutocomplete`, shared option interfaces, `UIDocumentHttp`, and the Signal Forms fields exported by this workspace. Existing HTTP document records can be supplied through `documents`; new files use `UiFileUploadItem` until an uploader resolves them to `UIDocumentHttp` metadata.

Do not pass Angular `FormControl` instances. Keep API adapters at the feature boundary and pass typed Signal Forms fields into UI components.

## Themes and Icons

Load the token stylesheet once and select `light`, `graphite`, or `midnight` on the document root. Register product-specific icons through `IconRegistry`; do not reintroduce PrimeIcons or global icon fonts.

## Table and Upload

Start with the minimal table and upload configurations, then enable sorting, filtering, state presets, editing, capture, or server adapters explicitly. Preserve stable row/document IDs because selection, upload progress, retry, and delete events use them as identity.
