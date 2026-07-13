import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { form, required } from '@angular/forms/signals';
import { UiPhoneInputComponent, type UiPhoneValue } from '@vertexng/design-system/material/forms/ui-phone-input/ui-phone-input.component';
import { ExamplePreviewComponent } from '../shared/example-preview.component';
import { ExamplesLayoutComponent } from '../shared/examples-layout.component';
import { DocsPageComponent, type DocsPageSection } from '../docs-page/docs-page.component';
import { UIPhoneInputExampleTemplate } from './phone-input-example-preview';

@Component({
  selector: 'app-phone-input-examples',
  standalone: true,
  imports: [DocsPageComponent, ExamplePreviewComponent, ExamplesLayoutComponent, UiPhoneInputComponent],
  template: `
    <app-docs-page kicker="Forms" title="Phone Input" description="International telephone entry with country search, formatting, E.164 values, and strict validation." [sections]="sections">
      <app-examples-layout title="Phone Input Examples" description="Each card demonstrates one focused configuration." [columns]="2">
        <div summary class="example-preview example-preview--wrap"><span class="docs-status-chip">{{ status() }}</span></div>
        <app-example-preview title="International mobile" description="Searchable country selector and E.164 model value." [htmlCode]="examples.basic.html" [tsCode]="examples.basic.ts">
          <div preview class="field-grid"><ui-phone-input [control]="demoForm.mobile" defaultCountry="US" label="Mobile number" hint="Stored as an E.164 value" (valueChange)="record('Mobile', $event)" /></div>
        </app-example-preview>
        <app-example-preview title="Preferred countries" description="Frequently used countries stay at the top of the menu." [htmlCode]="examples.preferred.html" [tsCode]="examples.preferred.ts">
          <div preview class="field-grid"><ui-phone-input [control]="demoForm.support" defaultCountry="IN" [preferredCountries]="preferredCountries" label="Support number" (valueChange)="record('Support', $event)" /></div>
        </app-example-preview>
        <app-example-preview title="Restricted region" description="Country availability can be limited for regional workflows." [htmlCode]="examples.restricted.html" [tsCode]="examples.restricted.ts">
          <div preview class="field-grid"><ui-phone-input [control]="demoForm.regional" [onlyCountries]="northAmericanCountries" label="North America number" (valueChange)="record('Regional', $event)" /></div>
        </app-example-preview>
      </app-examples-layout>
    </app-docs-page>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PhoneInputExamplesComponent {
  protected readonly examples = UIPhoneInputExampleTemplate;
  protected readonly preferredCountries = ['IN', 'US', 'GB'] as const;
  protected readonly northAmericanCountries = ['US', 'CA', 'MX'] as const;
  protected readonly status = signal('Waiting for phone input');
  private readonly model = signal({ mobile: '', support: '+919876543210', regional: '' });
  protected readonly demoForm = form(this.model, path => required(path.mobile, { message: 'Mobile number is required' }));
  protected readonly sections: DocsPageSection[] = [{ id: 'examples', label: 'Examples' }, { id: 'api', label: 'API' }];

  protected record(scope: string, value: UiPhoneValue | null): void {
    this.status.set(value ? `${scope}: ${value.e164Number} (${value.isValid ? 'valid' : 'invalid'})` : `${scope}: incomplete`);
  }
}