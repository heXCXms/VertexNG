export const UIDateTimeExampleTemplate = {
  datepicker: { ts: `interface DateTimeModel {
  birthDate: Date | null;
  startDate: Date | null;
}

protected readonly model = signal<DateTimeModel>({
  birthDate: null,
  startDate: new Date()
});

protected readonly demoForm = form(this.model, path => {
  required(path.birthDate, { message: 'Choose a birth date' });
});

protected recordDate(scope: string, value: Date | null): void {
  this.dateEvent.set(\`\${scope}: \${this.formatDate(value)}\`);
}` },
  timePicker: { ts: `interface DateTimeModel {
  appointmentTime: string | null;
  shiftTime: string | null;
}

protected readonly model = signal<DateTimeModel>({
  appointmentTime: null,
  shiftTime: '08:00'
});

protected readonly demoForm = form(this.model, path => {
  required(path.appointmentTime, { message: 'Choose an appointment time' });
});

protected recordTime(scope: string, value: TimePickerValue): void {
  this.timeEvent.set(\`\${scope}: \${value || 'empty'}\`);
}` },
  constraints: { ts: `protected readonly minDate = new Date(2026, 0, 1);
protected readonly maxDate = new Date(2026, 11, 31);

protected readonly model = signal({
  constrainedDate: new Date(2026, 6, 15),
  serviceWindowTime: '10:30 AM'
});

protected readonly demoForm = form(this.model);` },
  constraintsItem1: { html: `<ui-datepicker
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
            />` },
  constraintsItem2: { html: `<ui-time-picker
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
            />` },
  timePickerItem1: { html: `<ui-time-picker [control]="demoForm.appointmentTime" [minuteStep]="15" [showClear]="true" label="Appointment Time" hint="Required 12-hour panel with 15-minute steps" requiredMessage="Choose an appointment time" (valueChange)="recordTime('Appointment Time', $event)" (panelOpenChange)="recordPanel('Appointment Time', $event)" (onClear)="recordTimeClear('Appointment Time')" />` },
  timePickerItem2: { html: `<ui-time-picker [control]="demoForm.shiftTime" hourFormat="24" [minuteStep]="30" [showClear]="true" label="Shift Time" hint="24-hour panel with 30-minute steps" (valueChange)="recordTime('Shift Time', $event)" (panelOpenChange)="recordPanel('Shift Time', $event)" (onClear)="recordTimeClear('Shift Time')" />` },
  timePickerItem3: { html: `<ui-time-picker [control]="demoForm.handoffTime" hourFormat="24" [showSeconds]="true" [secondStep]="5" [showClear]="true" label="Handoff Time" hint="Seconds and 5-second steps" (valueChange)="recordTime('Handoff Time', $event)" (panelOpenChange)="recordPanel('Handoff Time', $event)" (onClear)="recordTimeClear('Handoff Time')" />` },
  timePickerItem4: { html: `<ui-time-picker [control]="demoForm.readonlyTime" [showClear]="true" label="Readonly Time" hint="Review-only time" (valueChange)="recordTime('Readonly Time', $event)" />` },
  timePickerItem5: { html: `<ui-time-picker [control]="demoForm.disabledTime" [showClear]="true" label="Disabled Time" hint="Unavailable control" />` },
  datepickerItem1: { html: `<ui-datepicker
              [control]="demoForm.birthDate"
              label="Birth Date"
              placeholder="Choose a date"
              hint="Required field"
              requiredMessage="Choose a birth date"
              (dateSelect)="recordDate('Birth Date', $event)"
            />` },
  datepickerItem2: { html: `<ui-datepicker [control]="demoForm.startDate" [showClear]="true" [showTodayButton]="true" label="Start Date" hint="Prefilled and clearable" (dateSelect)="recordDate('Start Date', $event)" (clear)="recordDateClear('Start Date')" />` },
  datepickerItem3: { html: `<ui-datepicker [control]="demoForm.appointmentDateTime" [showClear]="true" [showTodayButton]="true" label="Appointment Date" hint="Pair with a time picker when a workflow needs both" (dateSelect)="recordDate('Appointment Date', $event)" (clear)="recordDateClear('Appointment Date')" />` },
  datepickerItem4: { html: `<ui-datepicker [control]="demoForm.readonlyDate" [showClear]="true" [showTodayButton]="true" label="Readonly Date" hint="Review-only date" (dateSelect)="recordDate('Readonly Date', $event)" (clear)="recordDateClear('Readonly Date')" />` },
  datepickerInline: { html: `<ui-datepicker [control]="demoForm.inlineDate" [inline]="true" label="Inline Calendar" (dateSelect)="recordDate('Inline Calendar', $event)" />` },
  datepickerMonth: { html: `<ui-datepicker [control]="demoForm.billingMonth" view="month" label="Billing Month" (dateSelect)="recordDate('Billing Month', $event)" />` },
  datepickerYear: { html: `<ui-datepicker [control]="demoForm.fiscalYear" view="year" label="Fiscal Year" (dateSelect)="recordDate('Fiscal Year', $event)" />` },
  datepickerItem5: { html: `<ui-datepicker [control]="demoForm.disabledDate" label="Disabled Date" />` },
  datepickerRange: {
    html: `<ui-date-range
  [control]="demoForm.reportingRange"
  label="Reporting period"
  [minDate]="minDate"
  [maxDate]="maxDate"
  hint="Select start and end dates"
  (valueChange)="recordRange($event)"
/>`,
    ts: `readonly model = signal({
  reportingRange: { begin: null, end: null } as UiDateRangeValue
});
readonly demoForm = form(this.model);`
  }
} as const;
