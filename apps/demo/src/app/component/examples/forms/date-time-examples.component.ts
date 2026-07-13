import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { disabled, form, readonly as readonlyField, required } from '@angular/forms/signals';
import { ActivatedRoute } from '@angular/router';
import { UiButtonComponent } from '@vertexng/design-system/material/actions/ui-button/ui-button.component';
import { UiDatepickerComponent } from '@vertexng/design-system/material/forms/ui-datepicker/ui-datepicker.component';
import { UiDateRangeComponent, type UiDateRangeValue } from '@vertexng/design-system/material/forms/ui-date-range/ui-date-range.component';
import { TimePickerValue, UiTimePickerComponent } from '@vertexng/design-system/material/forms/ui-time-picker/ui-time-picker.component';
import { DocsPageComponent, DocsPageSection } from '../docs-page/docs-page.component';
import { ExamplePreviewComponent } from '../shared/example-preview.component';
import { ExamplesLayoutComponent } from '../shared/examples-layout.component';
import { UIDateTimeExampleTemplate } from './date-time-example-preview';

interface DateTimeModel {
  birthDate: Date | null;
  startDate: Date | null;
  appointmentDateTime: Date | null;
  appointmentTime: string | null;
  shiftTime: string | null;
  handoffTime: string | null;
  readonlyTime: string | null;
  disabledTime: string | null;
  serviceWindowTime: string | null;
  constrainedDate: Date | null;
  readonlyDate: Date | null;
  disabledDate: Date | null;
  inlineDate: Date | null;
  billingMonth: Date | null;
  fiscalYear: Date | null;
  reportingRange: UiDateRangeValue;
}

@Component({
  selector: 'app-date-time-examples',
  standalone: true,
  imports: [DocsPageComponent, ExamplePreviewComponent, UiButtonComponent, UiDatepickerComponent, UiDateRangeComponent, UiTimePickerComponent, ExamplesLayoutComponent],
  template: `
    <app-docs-page
      kicker="Forms"
      [title]="pageTitle()"
      [description]="pageDescription()"
      [sections]="sections()"
    >
      @if (isActive('basic')) {
      <app-examples-layout [columns]="2"
        id="basic"
        kicker="Examples"
        title="Datepicker"
        description="Single date selection backed by signal form fields."
      >
        <div summary class="example-preview example-preview--wrap date-time-preview-toolbar">
          <ui-button label="Show validation" size="small" variant="secondary" [outlined]="true" (onClick)="showValidation()" />
          <span class="docs-status-chip">{{ dateStatus() }}</span>
          <span class="docs-status-chip">Date event: {{ dateEvent() }}</span>
        </div>
                <app-example-preview title="Birth Date" description="Required, prefilled, readonly, disabled, clearable, today button, and event states." [htmlCode]="examples.datepickerItem1.html" [tsCode]="examples.datepicker.ts">
          <div preview class="field-grid">
            <ui-datepicker
            [control]="demoForm.birthDate"
            label="Birth Date"
            placeholder="Choose a date"
            hint="Required field"
            requiredMessage="Choose a birth date"
            (dateSelect)="recordDate('Birth Date', $event)"
            />
          </div>
        </app-example-preview>

        <app-example-preview title="Start Date" description="Required, prefilled, readonly, disabled, clearable, today button, and event states." [htmlCode]="examples.datepickerItem2.html" [tsCode]="examples.datepicker.ts">
          <div preview class="field-grid">
            <ui-datepicker [control]="demoForm.startDate" [showClear]="true" [showTodayButton]="true" label="Start Date" hint="Prefilled and clearable" (dateSelect)="recordDate('Start Date', $event)" (clear)="recordDateClear('Start Date')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Appointment Date" description="Required, prefilled, readonly, disabled, clearable, today button, and event states." [htmlCode]="examples.datepickerItem3.html" [tsCode]="examples.datepicker.ts">
          <div preview class="field-grid">
            <ui-datepicker [control]="demoForm.appointmentDateTime" [showClear]="true" [showTodayButton]="true" label="Appointment Date" hint="Pair with a time picker when a workflow needs both" (dateSelect)="recordDate('Appointment Date', $event)" (clear)="recordDateClear('Appointment Date')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Readonly Date" description="Required, prefilled, readonly, disabled, clearable, today button, and event states." [htmlCode]="examples.datepickerItem4.html" [tsCode]="examples.datepicker.ts">
          <div preview class="field-grid">
            <ui-datepicker [control]="demoForm.readonlyDate" [showClear]="true" [showTodayButton]="true" label="Readonly Date" hint="Review-only date" (dateSelect)="recordDate('Readonly Date', $event)" (clear)="recordDateClear('Readonly Date')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Disabled Date" description="Required, prefilled, readonly, disabled, clearable, today button, and event states." [htmlCode]="examples.datepickerItem5.html" [tsCode]="examples.datepicker.ts">
          <div preview class="field-grid">
            <ui-datepicker [control]="demoForm.disabledDate" label="Disabled Date" />
          </div>
        </app-example-preview>
        <app-example-preview title="Inline Calendar" description="Always-visible bounded calendar." [htmlCode]="examples.datepickerInline.html" [tsCode]="examples.datepicker.ts">
          <div preview><ui-datepicker [control]="demoForm.inlineDate" [inline]="true" label="Inline Calendar" (dateSelect)="recordDate('Inline Calendar', $event)" /></div>
        </app-example-preview>
        <app-example-preview title="Billing Month" description="Month-level selection commits the first day of the month." [htmlCode]="examples.datepickerMonth.html" [tsCode]="examples.datepicker.ts">
          <div preview class="field-grid"><ui-datepicker [control]="demoForm.billingMonth" view="month" label="Billing Month" (dateSelect)="recordDate('Billing Month', $event)" /></div>
        </app-example-preview>
        <app-example-preview title="Fiscal Year" description="Year-level selection commits January 1." [htmlCode]="examples.datepickerYear.html" [tsCode]="examples.datepicker.ts">
          <div preview class="field-grid"><ui-datepicker [control]="demoForm.fiscalYear" view="year" label="Fiscal Year" (dateSelect)="recordDate('Fiscal Year', $event)" /></div>
        </app-example-preview>
        <app-example-preview title="Date Range" description="Two Signal Forms date fields with bounded, normalized ordering." [htmlCode]="examples.datepickerRange.html" [tsCode]="examples.datepickerRange.ts">
          <div preview class="field-grid"><ui-date-range [control]="demoForm.reportingRange" label="Reporting period" [minDate]="minDate" [maxDate]="maxDate" hint="Select start and end dates" (valueChange)="recordRange($event)" /></div>
        </app-example-preview>
      </app-examples-layout>
      }

      @if (isActive('time-picker')) {
      <app-examples-layout [columns]="2"
        id="time-picker"
        kicker="Examples"
        title="Time Picker"
        description="Standalone time inputs use a Signal Forms text field, keyboard-friendly typing, a compact picker panel, and optional range limits."
      >
        <div summary class="example-preview example-preview--wrap date-time-preview-toolbar">
          <span class="docs-status-chip">{{ timeStatus() }}</span>
          <span class="docs-status-chip">Time event: {{ timeEvent() }}</span>
          <span class="docs-status-chip">Panel: {{ panelEvent() }}</span>
        </div>
                <app-example-preview title="Appointment Time" description="12-hour, 24-hour, seconds, readonly, disabled, clearable, and panel lifecycle states." [htmlCode]="examples.timePickerItem1.html" [tsCode]="examples.timePicker.ts">
          <div preview class="field-grid">
            <ui-time-picker [control]="demoForm.appointmentTime" [minuteStep]="15" [showClear]="true" label="Appointment Time" hint="Required 12-hour panel with 15-minute steps" requiredMessage="Choose an appointment time" (valueChange)="recordTime('Appointment Time', $event)" (panelOpenChange)="recordPanel('Appointment Time', $event)" (onClear)="recordTimeClear('Appointment Time')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Shift Time" description="12-hour, 24-hour, seconds, readonly, disabled, clearable, and panel lifecycle states." [htmlCode]="examples.timePickerItem2.html" [tsCode]="examples.timePicker.ts">
          <div preview class="field-grid">
            <ui-time-picker [control]="demoForm.shiftTime" hourFormat="24" [minuteStep]="30" [showClear]="true" label="Shift Time" hint="24-hour panel with 30-minute steps" (valueChange)="recordTime('Shift Time', $event)" (panelOpenChange)="recordPanel('Shift Time', $event)" (onClear)="recordTimeClear('Shift Time')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Handoff Time" description="12-hour, 24-hour, seconds, readonly, disabled, clearable, and panel lifecycle states." [htmlCode]="examples.timePickerItem3.html" [tsCode]="examples.timePicker.ts">
          <div preview class="field-grid">
            <ui-time-picker [control]="demoForm.handoffTime" hourFormat="24" [showSeconds]="true" [secondStep]="5" [showClear]="true" label="Handoff Time" hint="Seconds and 5-second steps" (valueChange)="recordTime('Handoff Time', $event)" (panelOpenChange)="recordPanel('Handoff Time', $event)" (onClear)="recordTimeClear('Handoff Time')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Readonly Time" description="12-hour, 24-hour, seconds, readonly, disabled, clearable, and panel lifecycle states." [htmlCode]="examples.timePickerItem4.html" [tsCode]="examples.timePicker.ts">
          <div preview class="field-grid">
            <ui-time-picker [control]="demoForm.readonlyTime" [showClear]="true" label="Readonly Time" hint="Review-only time" (valueChange)="recordTime('Readonly Time', $event)" />
          </div>
        </app-example-preview>

        <app-example-preview title="Disabled Time" description="12-hour, 24-hour, seconds, readonly, disabled, clearable, and panel lifecycle states." [htmlCode]="examples.timePickerItem5.html" [tsCode]="examples.timePicker.ts">
          <div preview class="field-grid">
            <ui-time-picker [control]="demoForm.disabledTime" [showClear]="true" label="Disabled Time" hint="Unavailable control" />
          </div>
        </app-example-preview>
      </app-examples-layout>
      }

      @if (isActive('constraints') || isActive('time-picker')) {
      <app-examples-layout [columns]="2"
        id="constraints"
        kicker="Examples"
        title="Constraints"
        description="Min and max boundaries are passed to the date and time wrappers."
      >
        <div summary class="example-preview example-preview--wrap date-time-preview-toolbar">
          <span class="docs-status-chip">{{ constraintStatus() }}</span>
          <span class="docs-status-chip">Constraint event: {{ constraintEvent() }}</span>
        </div>
                <app-example-preview title="Allowed Window" description="Min and max boundaries for datepicker and time picker workflows." [htmlCode]="examples.constraintsItem1.html" [tsCode]="examples.constraints.ts">
          <div preview class="field-grid">
            <ui-datepicker
            [control]="demoForm.constrainedDate"
            [minDate]="minDate"
            [maxDate]="maxDate"
            [showClear]="true"
            [showTodayButton]="true"
            [showButtonBar]="true"
            label="Allowed Window"
            hint="Only 2026 dates are selectable"
            (dateSelect)="recordConstraintDate($event)"
            (clear)="recordDateClear('Allowed Window')"
            />
          </div>
        </app-example-preview>

        <app-example-preview title="Service Window" description="Min and max boundaries for datepicker and time picker workflows." [htmlCode]="examples.constraintsItem2.html" [tsCode]="examples.constraints.ts">
          <div preview class="field-grid">
            <ui-time-picker
            [control]="demoForm.serviceWindowTime"
            [minuteStep]="15"
            min="9:00 AM"
            max="5:30 PM"
            [showClear]="true"
            label="Service Window"
            hint="Only 9:00 AM to 5:30 PM is valid"
            (valueChange)="recordConstraintTime($event)"
            (panelOpenChange)="recordPanel('Service Window', $event)"
            (onClear)="recordTimeClear('Service Window')"
            />
          </div>
        </app-example-preview>
      </app-examples-layout>
      }
    </app-docs-page>
  `,
  styles: [`
    .date-time-preview-toolbar {
      margin-bottom: 1.25rem;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DateTimeExamplesComponent {
  protected readonly examples = UIDateTimeExampleTemplate;
  private readonly route = inject(ActivatedRoute);
  private readonly routeSection = this.route.snapshot.routeConfig?.path?.split('/').pop() ?? 'all';
  protected readonly minDate = new Date(2026, 0, 1);
  protected readonly maxDate = new Date(2026, 11, 31);

  protected readonly model = signal<DateTimeModel>({
    birthDate: null,
    startDate: new Date(),
    appointmentDateTime: new Date(2026, 6, 15, 9, 30),
    appointmentTime: null,
    shiftTime: '08:00',
    handoffTime: '16:20:35',
    readonlyTime: '11:15 AM',
    disabledTime: '6:00 PM',
    serviceWindowTime: '10:30 AM',
    constrainedDate: new Date(2026, 6, 15),
    readonlyDate: new Date(2026, 2, 10),
    disabledDate: new Date(),
    inlineDate: new Date(2026, 4, 20),
    billingMonth: new Date(2026, 6, 1),
    fiscalYear: new Date(2026, 0, 1),
    reportingRange: { begin: null, end: null }
  });

  protected readonly dateEvent = signal('Waiting for date interaction');
  protected readonly timeEvent = signal('Waiting for time interaction');
  protected readonly panelEvent = signal('closed');
  protected readonly constraintEvent = signal('Waiting for constrained input');

  protected readonly demoForm = form(this.model, path => {
    required(path.birthDate, { message: 'Choose a birth date' });
    required(path.appointmentTime, { message: 'Choose an appointment time' });
    readonlyField(path.readonlyDate, { when: () => true });
    disabled(path.disabledDate, { when: () => true });
    readonlyField(path.readonlyTime, { when: () => true });
    disabled(path.disabledTime, { when: () => true });
  });

  protected readonly dateStatus = computed(() => {
    const value = this.model();
    return `Birth: ${this.formatDate(value.birthDate)} | Start: ${this.formatDate(value.startDate)} | Appt: ${this.formatDate(value.appointmentDateTime)}`;
  });

  protected readonly timeStatus = computed(() => {
    const value = this.model();
    return `Appointment: ${value.appointmentTime || 'empty'} | Shift: ${value.shiftTime || 'empty'} | Handoff: ${value.handoffTime || 'empty'}`;
  });

  protected readonly constraintStatus = computed(() => {
    const value = this.model();
    return `Allowed: ${this.formatDate(value.constrainedDate)} | Service: ${value.serviceWindowTime || 'empty'}`;
  });

  private readonly allSections: DocsPageSection[] = [
    { id: 'basic', label: 'Basic' },
    { id: 'time-picker', label: 'Time Picker' },
    { id: 'constraints', label: 'Constraints' }
  ];

  protected readonly pageTitle = computed(() => this.routeSection === 'time-picker' ? 'Time Picker' : 'Datepicker');

  protected readonly pageDescription = computed(() => this.routeSection === 'time-picker'
    ? 'Standalone time inputs with keyboard-friendly typing, picker panels, and optional range limits.'
    : 'Single date selection with required, prefilled, disabled, readonly, min, and max states.');

  protected readonly sections = computed<DocsPageSection[]>(() => this.allSections.filter(section => this.isActive(section.id)));


  protected isActive(section: string): boolean {
    if (this.routeSection === 'datepicker') {
      return section === 'basic' || section === 'constraints';
    }

    return this.routeSection === section || this.routeSection === 'all';
  }

  protected showValidation(): void {
    this.demoForm().markAsTouched();
    this.demoForm.birthDate().markAsTouched();
    this.demoForm.birthDate().markAsDirty();
    this.demoForm.appointmentTime().markAsTouched();
    this.demoForm.appointmentTime().markAsDirty();
    this.dateEvent.set('validation requested');
    this.timeEvent.set('validation requested');
  }

  protected recordDate(scope: string, value: Date | null): void {
    this.dateEvent.set(`${scope}: ${this.formatDate(value)}`);
  }

  protected recordDateClear(scope: string): void {
    this.dateEvent.set(`${scope}: cleared`);
    this.constraintEvent.set(`${scope}: cleared`);
  }

  protected recordTime(scope: string, value: TimePickerValue): void {
    this.timeEvent.set(`${scope}: ${value || 'empty'}`);
  }

  protected recordTimeClear(scope: string): void {
    this.timeEvent.set(`${scope}: cleared`);
    this.constraintEvent.set(`${scope}: cleared`);
  }

  protected recordPanel(scope: string, isOpen: boolean): void {
    this.panelEvent.set(`${scope}: ${isOpen ? 'open' : 'closed'}`);
  }

  protected recordConstraintDate(value: Date | null): void {
    this.constraintEvent.set(`Allowed Window: ${this.formatDate(value)}`);
  }

  protected recordConstraintTime(value: TimePickerValue): void {
    this.constraintEvent.set(`Service Window: ${value || 'empty'}`);
  }

  protected recordRange(value: UiDateRangeValue): void {
    this.dateEvent.set(`Date Range: ${this.formatDate(value.begin)} to ${this.formatDate(value.end)}`);
  }

  private formatDate(value: Date | null): string {
    if (!value) {
      return 'empty';
    }

    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
