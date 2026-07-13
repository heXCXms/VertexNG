# Alex form compatibility

This design system targets the reusable behavior of the Alex controls while using Angular Signal Forms fields instead of `FormControl`.

| Alex family | Signal Forms component | Compatibility |
| --- | --- | --- |
| Input text, search, pattern and clear | `ui-input` | Supported |
| Number, decimal, currency, bounds and step | `ui-input-number` | Supported |
| Select, dropdown, grouped, filter and virtual options | `ui-select`, `ui-dropdown`, `ui-multi-select` | Supported |
| Autocomplete, multiple, async/loading and virtual options | `ui-autocomplete` | Supported |
| Checkbox and radio groups | `ui-checkbox`, `ui-checkbox-group`, `ui-radio-group` | Supported |
| Date, date range and time | `ui-datepicker`, `ui-date-range`, `ui-time-picker` | Supported |
| Telephone and country selection | `ui-phone-input` | Supported with E.164 values |
| PIN/OTP, mask and key filtering | `ui-otp`, `ui-input` | Supported |
| Color, slider and textarea/editor | Corresponding `ui-*` controls | Supported |
| File/document upload | `ui-file-upload` | Supported, including Alex document view models |
| Config-driven list filters | `ui-filter` | Supported with typed Signal Forms field configs |

Alex domain controls such as patient, doctor, department, nursing-station, inventory, catalog and HCP selectors remain application adapters. They can be supplied to generic select/autocomplete configs after their services map results into design-system options; domain HTTP calls and enums do not belong in the shared UI library.

## Signal Forms usage

```ts
readonly model = signal({ name: '', status: null as string | null, active: true });
readonly fields = form(this.model);
```

```html
<ui-input [control]="fields.name" label="Patient name" />
<ui-select [control]="fields.status" [options]="statusOptions" label="Status" />
<ui-checkbox [control]="fields.active" label="Active only" />
```

## Inline filter usage

```ts
readonly filterConfig: readonly UiFilterConfig[] = [
  {
    key: 'name',
    kind: 'search',
    control: this.fields.name,
    label: 'Patient name',
    placeholder: 'Search'
  },
  {
    key: 'status',
    kind: 'select',
    control: this.fields.status,
    label: 'Status',
    options: this.statusOptions,
    searchable: true
  },
  {
    key: 'active',
    kind: 'checkbox',
    control: this.fields.active,
    label: 'Active only',
    defaultValue: true
  }
];
```

```html
<ui-filter
  [configs]="filterConfig"
  layout="inline"
  [compactActions]="true"
  (filtersSubmitted)="loadPatients($event)"
  (filtersReset)="loadPatients($event)"
/>
```

## Alex domain adapter

Keep the Alex HTTP service in the application and map its result into a generic option contract.

```ts
readonly doctorOptions = toSignal(
  this.doctorService.list().pipe(
    map(doctors => DesignSystem.toAutocomplete(doctors, {
      id: 'id',
      label: doctor => doctor.fullName,
      disabled: 'disabled'
    }))
  ),
  { initialValue: [] }
);
```

```ts
{
  key: 'doctorId',
  kind: 'autocomplete',
  control: this.fields.doctorId,
  label: 'Doctor',
  options: this.doctorOptions(),
  minQueryLength: 0
}
```
