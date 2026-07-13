import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { disabled, form, required } from '@angular/forms/signals';
import { ActivatedRoute } from '@angular/router';
import { UiColorPickerComponent } from '@vertexng/design-system/material/forms/ui-color-picker/ui-color-picker.component';
import { UiDateRangeComponent, UiDateRangeValue } from '@vertexng/design-system/material/forms/ui-date-range/ui-date-range.component';
import { UiSelectSearchComponent, UiSelectSearchValue } from '@vertexng/design-system/material/forms/ui-select-search/ui-select-search.component';
import { DocsPageComponent, DocsPageSection } from '../docs-page/docs-page.component';
import { ExamplePreviewComponent } from '../shared/example-preview.component';
import { ExamplesLayoutComponent } from '../shared/examples-layout.component';
import { UIAdvancedFormExampleTemplate } from './advanced-form-example-preview';

@Component({
  selector: 'app-advanced-form-examples',
  standalone: true,
  imports: [
    DocsPageComponent,
    ExamplePreviewComponent,
    ExamplesLayoutComponent,
    UiColorPickerComponent,
    UiDateRangeComponent,
    UiSelectSearchComponent
  ],
  template: `
    <app-docs-page kicker="Forms" [title]="pageTitle()" [description]="pageDescription()" [sections]="sections()">
      @if (isActive('date-range')) {
        <app-examples-layout id="date-range" [columns]="1" title="Date Range" description="One typed Signal Forms range value with boundaries and normalized ordering.">
          <div summary class="docs-status-row"><span class="docs-status-chip">{{ rangeEvent() }}</span></div>
          <app-example-preview title="Reporting Window" description="Bounded required range that normalizes reverse selections." [htmlCode]="examples.dateRange.html" [tsCode]="examples.dateRange.ts">
            <div preview>
              <ui-date-range [control]="demoForm.reportingRange" label="Reporting window" [minDate]="minDate" [maxDate]="maxDate" [required]="true" hint="Select a start and end date" (valueChange)="rangeEvent.set(formatRange($event))" />
            </div>
          </app-example-preview>
        </app-examples-layout>
      }

      @if (isActive('color-picker')) {
        <app-examples-layout id="color-picker" [columns]="2" title="Color Picker" description="HSV color selection with hue, optional alpha, editable hex drafts, and explicit confirmation.">
          <div summary class="docs-status-row"><span class="docs-status-chip">Color: {{ colorEvent() }}</span></div>
          <app-example-preview title="Brand Color" description="HSV canvas, hue track, editable hex value, and explicit OK commit." [htmlCode]="examples.color.html" [tsCode]="examples.color.ts">
            <div preview>
              <ui-color-picker [control]="demoForm.brandColor" label="Brand color" [showValue]="true" hint="Changes commit only after OK" (valueChange)="colorEvent.set($event)" />
            </div>
          </app-example-preview>
          <app-example-preview title="Alpha Color" description="Adds an opacity track and stores eight-digit hexadecimal values." [htmlCode]="examples.colorAlpha.html" [tsCode]="examples.colorAlpha.ts">
            <div preview>
              <ui-color-picker [control]="demoForm.overlayColor" label="Overlay color" [alpha]="true" (valueChange)="colorEvent.set($event)" />
            </div>
          </app-example-preview>
          <app-example-preview title="Disabled Color" description="Disabled state is inherited from the Signal Forms field." [htmlCode]="examples.colorDisabled.html" [tsCode]="examples.colorDisabled.ts">
            <div preview>
              <ui-color-picker [control]="demoForm.disabledColor" label="Locked color" />
            </div>
          </app-example-preview>
        </app-examples-layout>
      }
      @if (isActive('select-search')) {
        <app-examples-layout id="select-search" [columns]="1" title="Select Search" description="A reusable scope selector and search field with one combined Signal Forms value event.">
          <div summary class="docs-status-row"><span class="docs-status-chip">{{ searchEvent() }}</span></div>
          <app-example-preview title="Scoped Search" description="Selection and query controls remain independently typed and composable." [htmlCode]="examples.selectSearch.html" [tsCode]="examples.selectSearch.ts">
            <div preview>
              <ui-select-search label="Search records" [selectionControl]="demoForm.searchScope" [searchControl]="demoForm.searchText" [options]="scopeOptions" [disableSearchWithoutSelection]="true" (valueChange)="searchEvent.set(formatSearch($event))" />
            </div>
          </app-example-preview>
        </app-examples-layout>
      }
    </app-docs-page>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdvancedFormExamplesComponent {
  protected readonly examples = UIAdvancedFormExampleTemplate;
  private readonly route = inject(ActivatedRoute);
  private readonly section = this.route.snapshot.routeConfig?.path?.split('/').pop() ?? 'date-range';

  protected readonly minDate = new Date(2025, 0, 1);
  protected readonly maxDate = new Date(2027, 11, 31);
  protected readonly model = signal({
    reportingRange: { begin: null, end: null } as UiDateRangeValue,
    brandColor: '#22c55e',
    overlayColor: '#0ea5e9cc',
    disabledColor: '#64748b',
    searchScope: 'all' as unknown,
    searchText: ''
  });
  protected readonly demoForm = form(this.model, path => {
    required(path.reportingRange);
    required(path.brandColor);
    disabled(path.disabledColor, { when: () => true });
  });
  protected readonly rangeEvent = signal('Range: empty');
  protected readonly colorEvent = signal('#22c55e');
  protected readonly searchEvent = signal('Scope: all | Query: empty');
  protected readonly scopeOptions = [
    { label: 'All records', value: 'all' },
    { label: 'Patients', value: 'patients' },
    { label: 'Appointments', value: 'appointments' }
  ];

  protected readonly pageTitle = computed(() => this.section === 'color-picker'
    ? 'Color Picker'
    : this.section === 'select-search' ? 'Select Search' : 'Date Range');
  protected readonly pageDescription = computed(() => this.section === 'color-picker'
    ? 'Signal Forms HSV color selection with optional alpha and explicit confirmation.'
    : this.section === 'select-search'
      ? 'Composed scope selection and search entry backed by independent Signal Forms fields.'
      : 'Signal Forms date ranges with typed boundaries and normalized ordering.');
  protected readonly sections = computed<DocsPageSection[]>(() => [{ id: this.section, label: this.pageTitle() }]);

  protected isActive(id: string): boolean {
    return this.section === id;
  }

  protected formatSearch(value: UiSelectSearchValue): string {
    return `Scope: ${String(value.selection ?? 'empty')} | Query: ${value.searchText || 'empty'}`;
  }

  protected formatRange(value: UiDateRangeValue): string {
    return `Range: ${this.date(value.begin)} to ${this.date(value.end)}`;
  }

  private date(value: Date | null): string {
    return value
      ? `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`
      : 'empty';
  }
}
