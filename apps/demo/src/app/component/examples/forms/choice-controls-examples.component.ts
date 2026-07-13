import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { form, required, requiredError, validate } from '@angular/forms/signals';
import { ActivatedRoute } from '@angular/router';
import { UiButtonComponent } from '@vertexng/design-system/material/actions/ui-button/ui-button.component';
import { UiCheckboxComponent } from '@vertexng/design-system/material/forms/ui-checkbox/ui-checkbox.component';
import { CheckboxOption, UiCheckboxGroupComponent } from '@vertexng/design-system/material/forms/ui-checkbox-group/ui-checkbox-group.component';
import { UiRadioComponent } from '@vertexng/design-system/material/forms/ui-radio/ui-radio.component';
import { RadioOption, UiRadioGroupComponent } from '@vertexng/design-system/material/forms/ui-radio-group/ui-radio-group.component';
import { type SliderRangeValue, UiSliderComponent } from '@vertexng/design-system/material/forms/ui-slider/ui-slider.component';
import { UiToggleComponent } from '@vertexng/design-system/material/forms/ui-toggle/ui-toggle.component';
import { DesignSystem } from '@vertexng/design-system-types/mapper/DesignSystem';
import { DocsPageComponent, DocsPageSection } from '../docs-page/docs-page.component';
import { ExamplePreviewComponent } from '../shared/example-preview.component';
import { ExamplesLayoutComponent } from '../shared/examples-layout.component';
import { UIChoiceControlsExampleTemplate } from './choice-controls-example-preview';

interface ChoiceOptionRecord extends Record<string, unknown> {
  label: string;
  value: string;
  description: string;
  disabled?: boolean;
}

interface ChoiceModel {
  acceptTerms: boolean;
  newsletter: boolean;
  disabledNewsletter: boolean;
  partialRollout: boolean;
  features: string[];
  emptyFeatures: string[];
  customScopes: string[];
  size: string;
  priority: string;
  notifications: boolean;
  mutedNotifications: boolean;
  volume: number;
  budgetMin: number;
  budgetMax: number;
  riskWindow: SliderRangeValue;
  approvalLimit: number;
  triageLevel: number;
  satisfaction: number;
}

@Component({
  selector: 'app-choice-controls-examples',
  standalone: true,
  imports: [DocsPageComponent, ExamplePreviewComponent, UiButtonComponent, UiCheckboxComponent, UiCheckboxGroupComponent, UiRadioComponent, UiRadioGroupComponent, UiSliderComponent, UiToggleComponent, ExamplesLayoutComponent],
  template: `
    <app-docs-page
      kicker="Forms"
      [title]="pageTitle()"
      [description]="pageDescription()"
      [sections]="sections()"
    >
      @if (isActive('checkbox')) {
      <app-examples-layout [columns]="2"
        id="checkbox"
        kicker="Examples"
        title="Checkbox"
        description="Boolean fields and grouped choices."
      >
        <div summary class="example-preview example-preview--wrap choice-preview-toolbar">
          <ui-button label="Show validation" size="small" variant="secondary" [outlined]="true" (onClick)="showValidation()" />
          <span class="docs-status-chip">{{ checkboxStatus() }}</span>
          <span class="docs-status-chip">Checkbox event: {{ checkboxEvent() }}</span>
          <span class="docs-status-chip">Group event: {{ groupEvent() }}</span>
        </div>
                <app-example-preview title="Accept terms" description="Boolean fields, array-backed checkbox values, validation, readonly, disabled, and empty states." [htmlCode]="examples.checkboxItem1.html" [tsCode]="examples.checkbox.ts">
          <div preview class="field-grid">
            <ui-checkbox
            [control]="demoForm.acceptTerms"
            label="Accept terms"
            hint="Required boolean field"
            requiredMessage="Accept the terms to continue"
            (valueChange)="checkboxEvent.set('Terms changed: ' + $event)"
            />
          </div>
        </app-example-preview>

        <app-example-preview title="Subscribe to newsletter" description="Boolean fields, array-backed checkbox values, validation, readonly, disabled, and empty states." [htmlCode]="examples.checkboxItem2.html" [tsCode]="examples.checkbox.ts">
          <div preview class="field-grid">
            <ui-checkbox [control]="demoForm.newsletter" [readonly]="true" label="Subscribe to newsletter" hint="Readonly checked state" />
          </div>
        </app-example-preview>

        <app-example-preview title="Partially enabled rollout" description="Boolean fields, array-backed checkbox values, validation, readonly, disabled, and empty states." [htmlCode]="examples.checkboxItem3.html" [tsCode]="examples.checkbox.ts">
          <div preview class="field-grid">
            <ui-checkbox [control]="demoForm.partialRollout" [indeterminate]="true" label="Partially enabled rollout" hint="Indeterminate state resolves on first click" />
          </div>
        </app-example-preview>

        <app-example-preview title="Disabled checked option" description="Boolean fields, array-backed checkbox values, validation, readonly, disabled, and empty states." [htmlCode]="examples.checkboxItem4.html" [tsCode]="examples.checkbox.ts">
          <div preview class="field-grid">
            <ui-checkbox [control]="demoForm.disabledNewsletter" [disabled]="true" label="Disabled checked option" hint="Disabled state keeps value unchanged" />
          </div>
        </app-example-preview>

        <app-example-preview title="Risk review scope" description="Boolean fields, array-backed checkbox values, validation, readonly, disabled, and empty states." [htmlCode]="examples.checkboxItem5.html" [tsCode]="examples.checkbox.ts">
          <div preview class="field-grid">
            <ui-checkbox [control]="demoForm.customScopes" [binary]="false" checkboxValue="risk" label="Risk review scope" hint="Single checkbox writing into an array field" />
          </div>
        </app-example-preview>

        <app-example-preview title="Enabled Features" description="Boolean fields, array-backed checkbox values, validation, readonly, disabled, and empty states." [htmlCode]="examples.checkboxItem6.html" [tsCode]="examples.checkbox.ts">
          <div preview class="field-grid">
            <ui-checkbox-group
            [control]="demoForm.features"
            [options]="featureOptions"
            label="Enabled Features"
            layout="horizontal"
            hint="At least one feature is required"
            requiredMessage="Select at least one feature"
            (selectionChange)="recordGroup($event)"
            />
          </div>
        </app-example-preview>

        <app-example-preview title="Empty Feature Set" description="Boolean fields, array-backed checkbox values, validation, readonly, disabled, and empty states." [htmlCode]="examples.checkboxItem7.html" [tsCode]="examples.checkbox.ts">
          <div preview class="field-grid">
            <ui-checkbox-group [control]="demoForm.emptyFeatures" [options]="emptyFeatureOptions" label="Empty Feature Set" emptyMessage="No features available for this role" />
          </div>
        </app-example-preview>
      </app-examples-layout>
      }

      @if (isActive('radio')) {
      <app-examples-layout [columns]="2"
        id="radio"
        kicker="Examples"
        title="Radio"
        description="Radio group plus individual radio controls bound to the same field."
      >
        <div summary class="example-preview example-preview--wrap choice-preview-toolbar">
          <span class="docs-status-chip">{{ radioStatus() }}</span>
          <span class="docs-status-chip">Radio event: {{ radioEvent() }}</span>
        </div>
                <app-example-preview title="Priority" description="Single-value radio selections with a mapped option group and individual radio controls." [htmlCode]="examples.radioItem1.html" [tsCode]="examples.radio.ts">
          <div preview class="field-grid">
            <ui-radio-group
            [control]="demoForm.priority"
            [options]="priorityOptions"
            label="Priority"
            layout="horizontal"
            hint="Required escalation choice"
            requiredMessage="Choose a priority"
            (valueChange)="recordRadio('Priority', $event)"
            />
          </div>
        </app-example-preview>

        <app-example-preview title="Small" description="Single-value radio selections with a mapped option group and individual radio controls." [htmlCode]="examples.radioItem2.html" [tsCode]="examples.radio.ts">
          <div preview class="field-grid">
            <ui-radio [control]="demoForm.size" name="size-inline" radioValue="sm" label="Small" (valueChange)="recordRadio('Size', $event)" />
          </div>
        </app-example-preview>

        <app-example-preview title="Medium" description="Single-value radio selections with a mapped option group and individual radio controls." [htmlCode]="examples.radioItem3.html" [tsCode]="examples.radio.ts">
          <div preview class="field-grid">
            <ui-radio [control]="demoForm.size" name="size-inline" radioValue="md" label="Medium" (valueChange)="recordRadio('Size', $event)" />
          </div>
        </app-example-preview>

        <app-example-preview title="Large" description="Single-value radio selections with a mapped option group and individual radio controls." [htmlCode]="examples.radioItem4.html" [tsCode]="examples.radio.ts">
          <div preview class="field-grid">
            <ui-radio [control]="demoForm.size" name="size-inline" radioValue="lg" label="Large" (valueChange)="recordRadio('Size', $event)" />
          </div>
        </app-example-preview>
      </app-examples-layout>
      }

      @if (isActive('toggle') || isActive('slider')) {
      <app-examples-layout [columns]="2"
        [id]="isActive('slider') && !isActive('toggle') ? 'slider' : 'toggle'"
        kicker="Examples"
        [title]="choiceInteractionTitle()"
        [description]="choiceInteractionDescription()"
      >
        <div summary class="example-preview example-preview--wrap choice-preview-toolbar">
          <span class="docs-status-chip">{{ toggleSliderStatus() }}</span>
          @if (isActive('toggle')) {
          <span class="docs-status-chip">Toggle event: {{ toggleEvent() }}</span>
          }
          @if (isActive('slider')) {
          <span class="docs-status-chip">Slider event: {{ rangeEvent() }}</span>
          }
        </div>
        @if (isActive('toggle')) {
        <app-example-preview title="Enable Notifications" description="Interactive boolean toggle." [htmlCode]="examples.notifications.html" [tsCode]="examples.notifications.ts">
          <div preview class="field-grid">
            <ui-toggle [control]="demoForm.notifications" label="Enable notifications" hint="Signal boolean toggle" (valueChange)="recordToggle($event)" />
          </div>
        </app-example-preview>
        <app-example-preview title="Muted Notifications" description="Readonly toggle state." [htmlCode]="examples.mutedNotifications.html" [tsCode]="examples.mutedNotifications.ts">
          <div preview class="field-grid">
            <ui-toggle [control]="demoForm.mutedNotifications" [readonly]="true" label="Muted notifications" hint="Readonly toggle state" />
          </div>
        </app-example-preview>
        }
        @if (isActive('slider')) {
        <app-example-preview title="Volume" description="Single numeric slider with exact input." [htmlCode]="examples.volume.html" [tsCode]="examples.volume.ts">
          <div preview class="field-grid">
            <ui-slider [control]="demoForm.volume" [min]="0" [max]="100" valueSuffix="%" [showInput]="true" [showTickMarks]="true" label="Volume" hint="Drag or type an exact percentage" (valueChange)="recordSlider('Volume', $event)" />
          </div>
        </app-example-preview>
        <app-example-preview title="Budget Range" description="Two-control range slider." [htmlCode]="examples.budget.html" [tsCode]="examples.budget.ts">
          <div preview class="field-grid">
            <ui-slider [range]="true" [startControl]="demoForm.budgetMin" [endControl]="demoForm.budgetMax" [min]="0" [max]="100000" [step]="5000" valuePrefix="$" [useGrouping]="true" [showInput]="true" [showTickMarks]="true" label="Budget range" hint="Two-thumb range with exact min and max entry" (rangeValueChange)="recordRange('Budget', $event)" />
          </div>
        </app-example-preview>
        <app-example-preview title="Risk Review Window" description="Object-backed range slider." [htmlCode]="examples.riskWindow.html" [tsCode]="examples.riskWindow.ts">
          <div preview class="field-grid">
            <ui-slider
              [rangeControl]="demoForm.riskWindow"
              [min]="0"
              [max]="30"
              [step]="1"
              valueSuffix=" days"
              [showInput]="true"
              [showTickMarks]="true"
              label="Risk review window"
              hint="Single object field storing start and end values"
              (rangeValueChange)="recordRange('Risk window', $event)"
            />
          </div>
        </app-example-preview>
        <app-example-preview class="example-span-all" title="Triage Level" description="Marked severity slider." [htmlCode]="examples.triageLevel.html" [tsCode]="examples.triageLevel.ts">
          <div preview class="field-grid">
            <ui-slider
              [control]="demoForm.triageLevel"
              [min]="1"
              [max]="5"
              [step]="1"
              [showRangeLabels]="false"
              [showMarks]="true"
              [marks]="triageMarks"
              [segmentColors]="triageSegmentColors"
              inputId="triage-level-slider"
              label="Triage level"
              hint="Thumb color follows the selected urgency level"
              (valueChange)="recordSlider('Triage level', $event)"
            />
          </div>
        </app-example-preview>
        <app-example-preview class="example-span-all" title="Ten-Point Scale" description="Ten precisely aligned marks without overlapping labels." [htmlCode]="examples.satisfaction.html" [tsCode]="examples.satisfaction.ts">
          <div preview class="field-grid">
            <ui-slider
              [control]="demoForm.satisfaction"
              [min]="1"
              [max]="10"
              [step]="1"
              [showRangeLabels]="false"
              [showMarks]="true"
              [marks]="satisfactionMarks"
              inputId="satisfaction-slider"
              label="Satisfaction score"
              hint="Choose a score from 1 to 10"
              (valueChange)="recordSlider('Satisfaction', $event)"
            />
          </div>
        </app-example-preview>        <app-example-preview title="Approval Limit" description="Readonly numeric slider." [htmlCode]="examples.approvalLimit.html" [tsCode]="examples.approvalLimit.ts">
          <div preview class="field-grid">
            <ui-slider [control]="demoForm.approvalLimit" [min]="0" [max]="250000" [step]="5000" [readonly]="true" [showInput]="true" valuePrefix="$" [useGrouping]="true" label="Approval limit" hint="Readonly numeric range" />
          </div>
        </app-example-preview>
        }
      </app-examples-layout>
      }
    </app-docs-page>
  `,
  styles: [`
    .example-span-all {
      grid-column: 1 / -1;
    }

    .choice-preview-toolbar {
      margin-bottom: 1.25rem;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ChoiceControlsExamplesComponent {
  protected readonly examples = UIChoiceControlsExampleTemplate;
  private readonly route = inject(ActivatedRoute);
  private readonly routeSection = this.route.snapshot.routeConfig?.path?.split('/').pop() ?? 'all';
  private readonly featureOptionRecords: ChoiceOptionRecord[] = [
    { label: 'Audit trail', value: 'audit', description: 'Track sensitive changes' },
    { label: 'Notifications', value: 'notifications', description: 'User-facing alerts' },
    { label: 'Auto save', value: 'autosave', description: 'Persist drafts automatically' },
    { label: 'Analytics', value: 'analytics', description: 'Disabled sample', disabled: true }
  ];

  private readonly priorityOptionRecords: ChoiceOptionRecord[] = [
    { label: 'Low', value: 'low', description: 'Routine backlog' },
    { label: 'Medium', value: 'medium', description: 'Standard workflow' },
    { label: 'High', value: 'high', description: 'Needs attention' },
    { label: 'Critical', value: 'critical', description: 'Disabled sample', disabled: true }
  ];

  protected readonly model = signal<ChoiceModel>({
    acceptTerms: false,
    newsletter: true,
    disabledNewsletter: true,
    partialRollout: false,
    features: [],
    emptyFeatures: [],
    customScopes: [],
    size: '',
    priority: '',
    notifications: true,
    mutedNotifications: true,
    volume: 45,
    budgetMin: 20000,
    budgetMax: 65000,
    riskWindow: { start: 7, end: 21 },
    approvalLimit: 75000,
    triageLevel: 2,
    satisfaction: 7
  });

  protected readonly checkboxEvent = signal('Waiting for interaction');
  protected readonly groupEvent = signal('Waiting for group interaction');
  protected readonly radioEvent = signal('Waiting for radio interaction');
  protected readonly toggleEvent = signal('Waiting for toggle interaction');
  protected readonly rangeEvent = signal('Waiting for range interaction');

  protected readonly demoForm = form(this.model, path => {
    required(path.acceptTerms, { message: 'Accept the terms to continue' });
    validate(path.acceptTerms, ({ value }) => value() ? undefined : requiredError({ message: 'Accept the terms to continue' }));
    required(path.features, { message: 'Select at least one feature' });
    validate(path.features, ({ value }) => value().length ? undefined : requiredError({ message: 'Select at least one feature' }));
    required(path.priority, { message: 'Choose a priority' });
  });

  protected readonly checkboxStatus = computed(() => {
    const value = this.model();
    return `Terms: ${value.acceptTerms ? 'accepted' : 'not accepted'} | Features: ${this.formatArray(value.features)} | Scopes: ${this.formatArray(value.customScopes)}`;
  });

  protected readonly radioStatus = computed(() => {
    const value = this.model();
    return `Priority: ${value.priority || 'empty'} | Size: ${value.size || 'empty'}`;
  });

  protected readonly toggleSliderStatus = computed(() => {
    const value = this.model();
    return `Notifications: ${value.notifications ? 'on' : 'off'} | Volume: ${value.volume}% | Budget: ${value.budgetMin}-${value.budgetMax} | Risk: ${value.riskWindow.start}-${value.riskWindow.end}`;
  });

  protected readonly featureOptions: CheckboxOption[] = DesignSystem.toCheckbox(this.featureOptionRecords, {
    label: 'label',
    value: 'value',
    description: 'description',
    disabled: 'disabled'
  });

  protected readonly emptyFeatureOptions: CheckboxOption[] = [];

  protected readonly priorityOptions: RadioOption[] = DesignSystem.toRadio(this.priorityOptionRecords, {
    label: 'label',
    value: 'value',
    description: 'description',
    disabled: 'disabled'
  });

  protected readonly triageMarks = [
    { value: 1, label: 'Level 1', description: 'Immediate', color: '#ff2f58' },
    { value: 2, label: 'Level 2', description: 'Emergency', color: '#f6b21a' },
    { value: 3, label: 'Level 3', description: 'Urgency', color: '#16c26b' },
    { value: 4, label: 'Level 4', description: 'Semi-Urgency', color: '#1d7fff' },
    { value: 5, label: 'Level 5', description: 'Non-Urgency', color: '#64748b' }
  ];

  protected readonly triageSegmentColors = ['#ff2f58', '#f6b21a', '#16c26b', '#1d7fff', '#aeb4be'];

  protected readonly satisfactionMarks = Array.from({ length: 10 }, (_, index) => ({
    value: index + 1,
    label: String(index + 1)
  }));

  private readonly allSections: DocsPageSection[] = [
    { id: 'checkbox', label: 'Checkbox' },
    { id: 'radio', label: 'Radio' },
    { id: 'toggle', label: 'Toggle' },
    { id: 'slider', label: 'Slider' }
  ];

  protected readonly pageTitle = computed(() => this.allSections.find(section => section.id === this.routeSection)?.label ?? 'Choice Controls');

  protected readonly pageDescription = computed(() => {
    const descriptions: Record<string, string> = {
      checkbox: 'Boolean fields and grouped choices.',
      radio: 'Radio group plus individual radio controls bound to the same field.',
      toggle: 'Boolean switch controls for enabled, readonly, and event states.',
      slider: 'Numeric single-value and range controls with marks, ticks, and exact input.'
    };

    return descriptions[this.routeSection] ?? 'Checkbox, checkbox group, radio, radio group, toggle, and slider examples.';
  });

  protected readonly choiceInteractionTitle = computed(() => this.routeSection === 'slider' ? 'Slider' : this.routeSection === 'toggle' ? 'Toggle' : 'Toggle & Slider');

  protected readonly choiceInteractionDescription = computed(() => this.routeSection === 'slider'
    ? 'Numeric single-value and range controls.'
    : this.routeSection === 'toggle'
      ? 'Boolean interaction controls.'
      : 'Boolean and numeric interaction controls.');

  protected readonly toggleSliderHtml = computed(() => this.routeSection === 'toggle' ? this.examples.toggle.html : this.examples.slider.html);
  protected readonly toggleSliderTs = computed(() => this.routeSection === 'toggle' ? this.examples.toggle.ts : this.examples.slider.ts);

  protected readonly sections = computed<DocsPageSection[]>(() => this.allSections.filter(section => this.isActive(section.id)));


  protected isActive(section: string): boolean {
    return this.routeSection === section || this.routeSection === 'all';
  }

  protected showValidation(): void {
    this.demoForm().markAsTouched();
    this.demoForm.acceptTerms().markAsTouched();
    this.demoForm.features().markAsTouched();
    this.demoForm.priority().markAsTouched();
    this.checkboxEvent.set('validation requested');
    this.groupEvent.set('validation requested');
    this.radioEvent.set('validation requested');
  }

  protected recordGroup(value: unknown[]): void {
    this.groupEvent.set(`Features: ${this.formatArray(value)}`);
  }

  protected recordRadio(scope: string, value: unknown): void {
    this.radioEvent.set(`${scope}: ${String(value)}`);
  }

  protected recordToggle(value: boolean): void {
    this.toggleEvent.set(`Notifications: ${value ? 'on' : 'off'}`);
  }

  protected recordSlider(scope: string, value: number): void {
    this.rangeEvent.set(`${scope}: ${value}`);
  }

  protected recordRange(scope: string, value: SliderRangeValue): void {
    this.rangeEvent.set(`${scope}: ${value.start} to ${value.end}`);
  }

  private formatArray(value: readonly unknown[]): string {
    return value.length ? value.map(item => String(item)).join(', ') : 'empty';
  }
}
