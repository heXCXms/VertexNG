# Alex form-control compatibility

This matrix maps the public controls from `alex-frontend/libs/design-system` to the Signal Forms design system. Behavioral parity is the target. Legacy Reactive Forms ownership, translation-library coupling, CSS-only variants, reset flags, and application-specific templates are intentionally not copied.

| Alex control | Signal Forms replacement | Behavioral coverage |
| --- | --- | --- |
| `auto-complete` | `ui-autocomplete` | Single/multiple selection, force selection, delayed search, loading/empty states, clear, grouped and nested grouped options, virtual scrolling, chips, focus/blur/select/unselect events. |
| `control-validation` | Shared field error helpers in every control | Required, min/max, length, pattern, touched/dirty display and custom messages come from the Signal Forms field. |
| `dropdown` | `ui-dropdown` / `ui-select` | Single/multiple, filter, editable value, clear, lazy loading, disabled options and mapped option keys. |
| `file-picker` | `ui-file-upload` | Multiple files, accept/size/count limits, progress, async uploader, retry/remove/clear, preview, image editing and base64 generation. |
| `group-control-wrapper` | `ui-control-group` | Projected grouped controls, label, required/error/disabled state, separators and responsive stacking. |
| `group-select-search` | `ui-select-search` | Single/multiple scope, independent query field, combined typed event, disabled search without scope, change/submit emission. |
| `input-checkbox` | `ui-checkbox` / `ui-checkbox-group` | Binary and collection values, indeterminate, disabled/readonly, horizontal/vertical groups and typed events. |
| `input-color-picker` | `ui-color-picker` | Native swatch, editable hex value, optional alpha text value, disabled/readonly/required and typed change event. |
| `input-date` | `ui-datepicker` | Bounds, clear/today actions, readonly/disabled, inline calendar, date/month/year views and events. |
| `input-date-range` | `ui-date-range` | Independent typed boundaries, min/max, required state, reverse-order normalization and combined/start/end events. |
| `input-inline-calendar` | `ui-datepicker [inline]="true"` | Inline Material calendar with bounds and date selection. |
| `input-inline-range-calendar` | `ui-date-range` | Inline paired boundary inputs with responsive stacking; a two-calendar visual is intentionally not duplicated. |
| `input-month` | `ui-datepicker view="month"` | Month-level selection commits the first day of the selected month. |
| `input-year` | `ui-datepicker view="year"` | Year-level selection commits January 1 of the selected year. |
| `input-number` / `decimal.directive` | `ui-input-number` | Locale formatting, currency/prefix/suffix, decimals, negatives, min/max/step, buttons, clear and caret-safe draft editing. |
| `input-pin` | `ui-otp` | Length, numeric/custom key filter, masking, paste, autofocus, completion and keyboard movement. |
| `input-radio` | `ui-radio` / `ui-radio-group` | Single/group values, descriptions, disabled/readonly, horizontal/vertical layout and typed events. Complex embedded controls belong in projected composition rather than option data. |
| `input-slider` | `ui-slider` | Single/range fields, bounds, step, inputs, marks, segment colors, orientation and change/end events. |
| `input-tel` | `ui-phone-input` | Country search/preference/restriction, E.164 storage, national display and `libphonenumber-js` validation. |
| `input-text` | `ui-input` | Input types/modes, trim/key filtering, mask, clear, icons, autocomplete, character count and Signal Forms validation. |
| `input-text-group` | `ui-control-group` plus `ui-input` children | Typed fields remain independent and are visually grouped; the incomplete Alex wrapper model is not copied. |
| `input-textarea` | `ui-textarea` | Rows, autosize bounds, resize, length counter, clear, readonly/disabled and events. |
| `input-time-picker` | `ui-time-picker` | 12/24-hour entry, seconds, increments, min/max, now/clear, keyboard entry and panel events. |
| `input-toggle` | `ui-toggle` | Boolean Signal Forms value, label, required, readonly/disabled and value/blur events. |
| `select` | `ui-select` / `ui-multi-select` | Filtering, grouping, mapped keys, multiple chips/count, clear, virtual/lazy loading, limits and selection events. |

## Shared contracts

- `UIAutocompleteOption<T>` carries typed domain data, IDs, labels, descriptions, groups, nested `groupItems`, icons, disabled/hidden state and user-defined metadata.
- `DesignSystem.toAutocomplete`, `toSelect`, `toRadio`, and `toCheckbox` are the single mapping entry points for domain records.
- Signal Forms fields own value, required, disabled, readonly, dirty, touched and validation state. Components do not create or synchronize hidden `FormControl` instances.
- Search and lazy-data callbacks remain consumer-owned through typed outputs. This prevents service and pagination policy from being embedded in visual controls.

## Intentional differences

- Alex appearance booleans (`isIntact`, gradient, light/dark outline, fixed utility widths) map to design tokens and documented variants instead of separate API flags.
- Observable labels and Transloco directives are not embedded. Consumers resolve translated strings before passing them to controls.
- Reset flag inputs are omitted; consumers set Signal Forms field values directly.
- Arbitrary `TemplateRef<any>` inputs are not copied where existing semantic inputs or content projection provide a typed alternative.
- Embedded input/phone/dropdown controls inside radio option data are replaced by normal projected composition, preserving accessible form structure and independent validation.