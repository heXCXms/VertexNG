export const UIChoiceControlsExampleTemplate = {
  notifications: { html: `<ui-toggle [control]="demoForm.notifications" label="Enable notifications" />`, ts: `protected readonly demoForm = form(signal({ notifications: true }));` },
  mutedNotifications: { html: `<ui-toggle [control]="demoForm.mutedNotifications" [readonly]="true" label="Muted notifications" />`, ts: `protected readonly demoForm = form(signal({ mutedNotifications: true }));` },
  volume: { html: `<ui-slider [control]="demoForm.volume" [min]="0" [max]="100" [showInput]="true" label="Volume" />`, ts: `protected readonly demoForm = form(signal({ volume: 45 }));` },
  budget: { html: `<ui-slider [range]="true" [startControl]="demoForm.budgetMin" [endControl]="demoForm.budgetMax" label="Budget range" />`, ts: `protected readonly demoForm = form(signal({ budgetMin: 10000, budgetMax: 50000 }));` },
  riskWindow: { html: `<ui-slider [rangeControl]="demoForm.riskWindow" [min]="0" [max]="30" label="Risk review window" />`, ts: `protected readonly demoForm = form(signal({ riskWindow: { start: 5, end: 20 } }));` },
  triageLevel: { html: `<ui-slider [control]="demoForm.triageLevel" [min]="1" [max]="5" [showMarks]="true" label="Triage level" />`, ts: `protected readonly demoForm = form(signal({ triageLevel: 3 }));` },
  satisfaction: { html: `<ui-slider [control]="demoForm.satisfaction" [min]="1" [max]="10" [showMarks]="true" [marks]="satisfactionMarks" label="Satisfaction score" />`, ts: `protected readonly model = signal({ satisfaction: 7 });
protected readonly demoForm = form(this.model);
protected readonly satisfactionMarks = Array.from({ length: 10 }, (_, index) => ({ value: index + 1, label: String(index + 1) }));` },  approvalLimit: { html: `<ui-slider [control]="demoForm.approvalLimit" [readonly]="true" label="Approval limit" />`, ts: `protected readonly demoForm = form(signal({ approvalLimit: 150000 }));` },
  checkbox: { ts: `interface ChoiceModel {
  acceptTerms: boolean;
  features: string[];
  customScopes: string[];
}

protected readonly model = signal<ChoiceModel>({
  acceptTerms: false,
  features: [],
  customScopes: []
});

protected readonly demoForm = form(this.model, path => {
  required(path.acceptTerms, { message: 'Accept the terms to continue' });
  validate(path.acceptTerms, ({ value }) => value() ? undefined : requiredError({ message: 'Accept the terms to continue' }));
  required(path.features, { message: 'Select at least one feature' });
  validate(path.features, ({ value }) => value().length ? undefined : requiredError({ message: 'Select at least one feature' }));
});

protected readonly featureOptions = DesignSystem.toCheckbox(records, {
  label: 'label',
  value: 'value',
  description: 'description',
  disabled: 'disabled'
});` },
  radio: { ts: `interface ChoiceModel {
  priority: string;
  size: string;
}

protected readonly model = signal<ChoiceModel>({
  priority: '',
  size: ''
});

protected readonly demoForm = form(this.model, path => {
  required(path.priority, { message: 'Choose a priority' });
});

protected readonly priorityOptions = DesignSystem.toRadio(records, {
  label: 'label',
  value: 'value',
  description: 'description',
  disabled: 'disabled'
});` },
  toggle: { html: `<ui-toggle
  [control]="demoForm.notifications"
  label="Enable notifications"
  hint="Signal boolean toggle"
  (valueChange)="recordToggle($event)"
/>

<ui-toggle
  [control]="demoForm.mutedNotifications"
  [readonly]="true"
  label="Muted notifications"
  hint="Readonly toggle state"
/>`, ts: `interface ChoiceModel {
  notifications: boolean;
  mutedNotifications: boolean;
}

protected readonly model = signal<ChoiceModel>({
  notifications: true,
  mutedNotifications: true
});

protected readonly demoForm = form(this.model);

protected recordToggle(value: boolean): void {
  this.toggleEvent.set(\`Notifications: \${value ? 'on' : 'off'}\`);
}` },
  slider: { html: `<ui-slider
  [control]="demoForm.volume"
  [min]="0"
  [max]="100"
  valueSuffix="%"
  [showInput]="true"
  [showTickMarks]="true"
  label="Volume"
  (valueChange)="recordSlider('Volume', $event)"
/>

<ui-slider
  [rangeControl]="demoForm.riskWindow"
  [min]="0"
  [max]="30"
  [step]="1"
  valueSuffix=" days"
  [showInput]="true"
  [showTickMarks]="true"
  label="Risk review window"
  (rangeValueChange)="recordRange('Risk window', $event)"
/>`, ts: `interface ChoiceModel {
  volume: number;
  riskWindow: SliderRangeValue;
}

protected readonly model = signal<ChoiceModel>({
  volume: 45,
  riskWindow: { start: 7, end: 21 }
});

protected readonly demoForm = form(this.model);

protected recordSlider(scope: string, value: number): void {
  this.rangeEvent.set(\`\${scope}: \${value}\`);
}

protected recordRange(scope: string, value: SliderRangeValue): void {
  this.rangeEvent.set(\`\${scope}: \${value.start} to \${value.end}\`);
}` },
  radioItem1: { html: `<ui-radio-group
              [control]="demoForm.priority"
              [options]="priorityOptions"
              label="Priority"
              layout="horizontal"
              hint="Required escalation choice"
              requiredMessage="Choose a priority"
              (valueChange)="recordRadio('Priority', $event)"
            />` },
  radioItem2: { html: `<ui-radio [control]="demoForm.size" name="size-inline" radioValue="sm" label="Small" (valueChange)="recordRadio('Size', $event)" />` },
  radioItem3: { html: `<ui-radio [control]="demoForm.size" name="size-inline" radioValue="md" label="Medium" (valueChange)="recordRadio('Size', $event)" />` },
  radioItem4: { html: `<ui-radio [control]="demoForm.size" name="size-inline" radioValue="lg" label="Large" (valueChange)="recordRadio('Size', $event)" />` },
  checkboxItem1: { html: `<ui-checkbox
                [control]="demoForm.acceptTerms"
                label="Accept terms"
                hint="Required boolean field"
                requiredMessage="Accept the terms to continue"
                (valueChange)="checkboxEvent.set('Terms changed: ' + $event)"
              />` },
  checkboxItem2: { html: `<ui-checkbox [control]="demoForm.newsletter" [readonly]="true" label="Subscribe to newsletter" hint="Readonly checked state" />` },
  checkboxItem3: { html: `<ui-checkbox [control]="demoForm.partialRollout" [indeterminate]="true" label="Partially enabled rollout" hint="Indeterminate state resolves on first click" />` },
  checkboxItem4: { html: `<ui-checkbox [control]="demoForm.disabledNewsletter" [disabled]="true" label="Disabled checked option" hint="Disabled state keeps value unchanged" />` },
  checkboxItem5: { html: `<ui-checkbox [control]="demoForm.customScopes" [binary]="false" checkboxValue="risk" label="Risk review scope" hint="Single checkbox writing into an array field" />` },
  checkboxItem6: { html: `<ui-checkbox-group
              [control]="demoForm.features"
              [options]="featureOptions"
              label="Enabled Features"
              layout="horizontal"
              hint="At least one feature is required"
              requiredMessage="Select at least one feature"
              (selectionChange)="recordGroup($event)"
            />` },
  checkboxItem7: { html: `<ui-checkbox-group [control]="demoForm.emptyFeatures" [options]="emptyFeatureOptions" label="Empty Feature Set" emptyMessage="No features available for this role" />` }
} as const;
