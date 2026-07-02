import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { form, required } from '@angular/forms/signals';
import { UiDatepickerComponent } from '@angular-signal-form-design-system/design-system/material/forms/ui-datepicker/ui-datepicker.component';
import { DocsPageComponent, DocsPageSection, DocsPageStat } from '../docs-page/docs-page.component';

interface DateTimeModel {
  birthDate: Date | Date[] | null;
  startDate: Date | Date[] | null;
  disabledDate: Date | Date[] | null;
}

@Component({
  selector: 'app-date-time-examples',
  standalone: true,
  imports: [DocsPageComponent, UiDatepickerComponent],
  template: `
    <app-docs-page
      kicker="Forms"
      title="Date & Time"
      description="Datepicker examples for required, prefilled, disabled, min, and max date states."
      [sections]="sections"
      [stats]="stats"
    >
      <section id="basic" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Examples</span>
          <h2>Datepicker</h2>
          <p>Single date selection backed by a signal form field.</p>
        </div>
        <div class="example-card">
          <div class="field-grid">
            <ui-datepicker [control]="demoForm.birthDate" label="Birth Date" placeholder="Choose a date" />
            <ui-datepicker [control]="demoForm.startDate" label="Start Date" hint="Prefilled date" />
            <ui-datepicker [control]="demoForm.disabledDate" [disabled]="true" label="Disabled Date" />
          </div>
        </div>
      </section>

      <section id="constraints" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Examples</span>
          <h2>Constraints</h2>
          <p>Min and max date inputs are passed to the wrapper.</p>
        </div>
        <div class="example-card">
          <div class="field-grid">
            <ui-datepicker [control]="demoForm.startDate" [minDate]="minDate" [maxDate]="maxDate" label="Allowed Window" />
          </div>
        </div>
      </section>
    </app-docs-page>
  `,
  changeDetection: ChangeDetectionStrategy.Eager
})
export class DateTimeExamplesComponent {
  protected readonly minDate = new Date(2026, 0, 1);
  protected readonly maxDate = new Date(2026, 11, 31);

  protected readonly model = signal<DateTimeModel>({
    birthDate: null,
    startDate: new Date(),
    disabledDate: new Date()
  });

  protected readonly demoForm = form(this.model, path => {
    required(path.birthDate, { message: 'Choose a date' });
  });

  protected readonly sections: DocsPageSection[] = [
    { id: 'basic', label: 'Basic' },
    { id: 'constraints', label: 'Constraints' }
  ];

  protected readonly stats: DocsPageStat[] = [
    { value: 'Date', label: 'Field' },
    { value: 'Min', label: 'Max' },
    { value: 'Mat', label: 'Picker' }
  ];
}
