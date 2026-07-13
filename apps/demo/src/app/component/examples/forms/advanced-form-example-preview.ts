export const UIAdvancedFormExampleTemplate = {
  dateRange: {
    html: `<ui-date-range [control]="demoForm.reportingRange" label="Reporting window" [minDate]="minDate" [maxDate]="maxDate" [required]="true" (valueChange)="rangeEvent.set(formatRange($event))" />`,
    ts: `protected readonly model = signal({ reportingRange: { begin: null, end: null } as UiDateRangeValue });\nprotected readonly demoForm = form(this.model);`
  },
  selectSearch: {
    html: `<ui-select-search [selectionControl]="demoForm.searchScope" [searchControl]="demoForm.searchText" [options]="scopeOptions" label="Global search" (valueChange)="searchEvent.set(formatSearch($event))" />`,
    ts: `protected readonly model = signal({ searchScope: 'all', searchText: '' });\nprotected readonly demoForm = form(this.model);`
  },
  color: {
    html: `<ui-color-picker [control]="demoForm.brandColor" label="Brand color" [showValue]="true" (valueChange)="colorEvent.set($event)" />`,
    ts: `protected readonly model = signal({ brandColor: '#22c55e' });\nprotected readonly demoForm = form(this.model);`
  },
  colorAlpha: {
    html: `<ui-color-picker [control]="demoForm.overlayColor" label="Overlay color" [alpha]="true" (valueChange)="colorEvent.set($event)" />`,
    ts: `protected readonly model = signal({ overlayColor: '#0ea5e9cc' });\nprotected readonly demoForm = form(this.model);`
  },
  colorDisabled: {
    html: `<ui-color-picker [control]="demoForm.disabledColor" label="Locked color" />`,
    ts: `protected readonly demoForm = form(this.model, path => {\n  disabled(path.disabledColor, { when: () => true });\n});`
  }
} as const;
