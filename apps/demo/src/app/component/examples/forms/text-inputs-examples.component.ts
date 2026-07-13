import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { disabled, form, maxLength, minLength, pattern, readonly as readonlyField, required } from '@angular/forms/signals';
import { ActivatedRoute } from '@angular/router';
import { UiInputComponent } from '@vertexng/design-system/material/forms/ui-input/ui-input.component';
import { UiOtpComponent } from '@vertexng/design-system/material/forms/ui-otp/ui-otp.component';
import { DocsPageComponent, DocsPageSection } from '../docs-page/docs-page.component';
import { ExamplePreviewComponent } from '../shared/example-preview.component';
import { ExamplesLayoutComponent } from '../shared/examples-layout.component';
import { UITextInputsExampleTemplate } from './text-inputs-example-preview';

interface TextInputModel {
  name: string;
  email: string;
  search: string;
  website: string;
  readonlyName: string;
  disabledSearch: string;
  code: string;
  referenceId: string;
  clearableReferenceId: string;
  inviteCode: string;
  numericCode: string;
  alphaCode: string;
  customCode: string;
  phone: string;
  maskedPhone: string;
  maskedDate: string;
  maskedProduct: string;
  validationName: string;
  verificationCode: string;
  secureCode: string;
  inviteOtp: string;
  readonlyCode: string;
  disabledCode: string;
}

@Component({
  selector: 'app-text-inputs-examples',
  standalone: true,
  imports: [DocsPageComponent, ExamplePreviewComponent, UiInputComponent, UiOtpComponent, ExamplesLayoutComponent],
  template: `
    <app-docs-page
      kicker="Forms"
      [title]="pageTitle()"
      [description]="pageDescription()"
      [sections]="sections()"
    >
      @if (!isActive('otp')) {
      @for (example of examples.inputs; track example.id) {
        @if (isActive(example.id)) {
        <app-examples-layout [columns]="2"
          [id]="example.id"
          kicker="Examples"
          [title]="example.title"
          [description]="example.description"
        >
          <app-example-preview [title]="example.title" [description]="example.description" [htmlCode]="example.html" [tsCode]="examples.inputTypeScript">
            @switch (example.id) {
              @case ('text') {
                <ui-input [control]="demoForm.name" label="Full Name" placeholder="Enter your full name" autocomplete="name" autocapitalize="words" hint="Required with minimum length validation" />
              }
              @case ('email') {
                <ui-input [control]="demoForm.email" type="email" label="Email Address" placeholder="example@mail.com" autocomplete="email" />
              }
              @case ('search') {
                <ui-input [control]="demoForm.search" type="search" inputMode="search" [showClear]="true" label="Search" leftIcon="search" placeholder="Search records" autocomplete="off" />
              }
              @case ('url') {
                <ui-input [control]="demoForm.website" type="url" label="Website" leftIcon="link" placeholder="https://example.com" autocomplete="url" hint="Include https:// or http://" />
              }
              @case ('telephone') {
                <ui-input [control]="demoForm.phone" type="tel" label="Phone Number" placeholder="5551234567" autocomplete="tel" />
              }
              @case ('icons') {
                <ui-input [control]="demoForm.referenceId" label="Reference" leftIcon="tag" rightIcon="check-circle" placeholder="Enter reference" />
              }
              @case ('clearable') {
                <ui-input [control]="demoForm.clearableReferenceId" [showClear]="true" label="Reference ID" placeholder="Enter reference" />
              }
              @case ('readonly') {
                <ui-input [control]="demoForm.readonlyName" label="Account Owner" hint="This value cannot be edited" />
              }
              @case ('disabled') {
                <ui-input [control]="demoForm.disabledSearch" label="Archived Search" placeholder="Cannot edit" />
              }
              @case ('character-count') {
                <ui-input [control]="demoForm.code" [maxLength]="10" [showCharacterCount]="true" label="Short Code" placeholder="Max 10 characters" hint="Limited to 10 characters" />
              }
              @case ('key-filter-numeric') {
                <ui-input [control]="demoForm.numericCode" keyFilter="int" label="Numeric Code" placeholder="Digits only" />
              }
              @case ('key-filter-alpha') {
                <ui-input [control]="demoForm.alphaCode" keyFilter="alpha" label="Alphabetic Code" placeholder="Letters and spaces" />
              }
              @case ('key-filter-alphanum') {
                <ui-input [control]="demoForm.inviteCode" keyFilter="alphanum" [showClear]="true" label="Invite Code" placeholder="Letters and numbers only" hint="Punctuation is filtered out" />
              }
              @case ('key-filter-custom') {
                <ui-input [control]="demoForm.customCode" [keyFilter]="hexFilter" label="Hex Code" placeholder="0-9 and A-F" />
              }
              @case ('mask-phone') {
                <ui-input [control]="demoForm.maskedPhone" type="tel" mask="(999) 999-9999" [showClear]="true" label="Masked Phone" placeholder="(555) 123-4567" autocomplete="tel" />
              }
              @case ('mask-date') {
                <ui-input [control]="demoForm.maskedDate" inputMode="numeric" mask="99/99/9999" label="Service Date" placeholder="MM/DD/YYYY" />
              }
              @case ('mask-product') {
                <ui-input [control]="demoForm.maskedProduct" mask="aaa-9999" label="Product Code" placeholder="ABC-1234" />
              }
              @case ('validation') {
                <ui-input [control]="demoForm.validationName" label="Required Name" requiredMessage="Please enter a name" minLengthMessage="Enter at least two characters" />
                <div class="example-preview example-preview--wrap">
                  <button class="docs-native-button" type="button" (click)="showValidation()">Show validation</button>
                  <span class="docs-status-chip">Name: {{ model().validationName || 'empty' }}</span>
                </div>
              }
            }
          </app-example-preview>
        </app-examples-layout>
        }
      }
      }

      @if (isActive('otp')) {
      <app-examples-layout [columns]="2"
        id="otp"
        kicker="Examples"
        title="OTP"
        description="One-time passcode entry with paste, masking, readonly, and disabled states."
      >
                <app-example-preview title="Verification Code" description="One-time passcode entry with paste, separators, masking, alphanumeric mode, readonly, and disabled states." [htmlCode]="examples.otpItem1.html" [tsCode]="examples.otp.ts">
          <div preview class="field-grid">
            <ui-otp [control]="demoForm.verificationCode" [length]="6" [separatorEvery]="3" label="Verification Code" hint="Paste or type a six digit code" (valueChange)="otpValue.set($event)" (complete)="otpEvent.set('Verification complete: ' + $event)" />
          </div>
        </app-example-preview>

        <app-example-preview title="Masked OTP" description="One-time passcode entry with paste, separators, masking, alphanumeric mode, readonly, and disabled states." [htmlCode]="examples.otpItem2.html" [tsCode]="examples.otp.ts">
          <div preview class="field-grid">
            <ui-otp [control]="demoForm.secureCode" [length]="6" [mask]="true" size="lg" label="Masked OTP" hint="Masked entry for sensitive codes" (complete)="otpEvent.set('Masked code complete')" />
          </div>
        </app-example-preview>

        <app-example-preview title="Invite Code" description="One-time passcode entry with paste, separators, masking, alphanumeric mode, readonly, and disabled states." [htmlCode]="examples.otpItem3.html" [tsCode]="examples.otp.ts">
          <div preview class="field-grid">
            <ui-otp [control]="demoForm.inviteOtp" [length]="8" [integerOnly]="false" keyFilter="alphanum" [separatorEvery]="4" size="sm" label="Invite Code" hint="Alphanumeric keyFilter supports enterprise invite codes" />
          </div>
        </app-example-preview>

        <app-example-preview title="Readonly OTP" description="One-time passcode entry with paste, separators, masking, alphanumeric mode, readonly, and disabled states." [htmlCode]="examples.otpItem4.html" [tsCode]="examples.otp.ts">
          <div preview class="field-grid">
            <ui-otp [control]="demoForm.readonlyCode" [length]="6" label="Readonly OTP" hint="Review-only code" />
          </div>
        </app-example-preview>

        <app-example-preview title="Disabled OTP" description="One-time passcode entry with paste, separators, masking, alphanumeric mode, readonly, and disabled states." [htmlCode]="examples.otpItem5.html" [tsCode]="examples.otp.ts">
          <div preview class="field-grid">
            <ui-otp [control]="demoForm.disabledCode" [length]="6" label="Disabled OTP" />
          </div>
        </app-example-preview>
      </app-examples-layout>
      }
    </app-docs-page>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TextInputsExamplesComponent {
  protected readonly examples = UITextInputsExampleTemplate;
  private readonly route = inject(ActivatedRoute);
  private readonly routeSection = this.route.snapshot.routeConfig?.path?.split('/').pop() ?? 'all';
  protected readonly lastTextInputEvent = signal('Waiting for input');
  protected readonly otpEvent = signal('Waiting for completion');
  protected readonly otpValue = signal('');
  protected readonly hexFilter = /^[0-9A-Fa-f]$/;

  protected readonly model = signal<TextInputModel>({
    name: '',
    email: '',
    search: '',
    website: 'https://enterprise.example',
    readonlyName: 'Ada Lovelace',
    disabledSearch: 'Cannot edit',
    code: '',
    referenceId: 'ACME-2026-NORTH-AMERICA-OPERATIONS-PRIMARY-REFERENCE',
    clearableReferenceId: 'REF-2026-CLEARABLE',
    inviteCode: 'TEAM2026',
    numericCode: '2026',
    alphaCode: 'Alpha Team',
    customCode: 'C0FFEE',
    phone: '',
    maskedPhone: '',
    maskedDate: '',
    maskedProduct: '',
    validationName: '',
    verificationCode: '',
    secureCode: '123456',
    inviteOtp: 'AB12CD34',
    readonlyCode: '908172',
    disabledCode: '246810'
  });

  protected readonly demoForm = form(this.model, path => {
    required(path.name, { message: 'Name is required' });
    minLength(path.name, 2, { message: 'Use at least 2 characters' });
    required(path.email, { message: 'Email is required' });
    pattern(path.email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/, { message: 'Enter a valid email address' });
    pattern(path.website, /^https?:\/\/.+\..+$/, { message: 'Enter a valid URL' });
    readonlyField(path.readonlyName, { when: () => true });
    disabled(path.disabledSearch, { when: () => true });
    maxLength(path.code, 10, { message: 'Use 10 characters or fewer' });
    maxLength(path.referenceId, 72, { message: 'Use 72 characters or fewer' });
    maxLength(path.clearableReferenceId, 72, { message: 'Use 72 characters or fewer' });
    minLength(path.inviteCode, 4, { message: 'Use at least 4 characters' });
    minLength(path.numericCode, 2, { message: 'Use at least 2 digits' });
    minLength(path.alphaCode, 2, { message: 'Use at least 2 letters' });
    minLength(path.customCode, 2, { message: 'Use at least 2 hexadecimal characters' });
    pattern(path.phone, /^\d{10}$/, { message: 'Enter a 10-digit phone number' });
    pattern(path.maskedPhone, /^\(\d{3}\) \d{3}-\d{4}$/, { message: 'Enter a complete phone number' });
    pattern(path.maskedDate, /^$|^\d{2}\/\d{2}\/\d{4}$/, { message: 'Enter a complete date' });
    pattern(path.maskedProduct, /^$|^[A-Za-z]{3}-\d{4}$/, { message: 'Enter a complete product code' });
    required(path.validationName, { message: 'Name is required' });
    minLength(path.validationName, 2, { message: 'Use at least 2 characters' });
    required(path.verificationCode, { message: 'Enter the verification code' });
    minLength(path.verificationCode, 6, { message: 'Enter all 6 digits' });
    minLength(path.inviteOtp, 8, { message: 'Use all 8 invite characters' });
    readonlyField(path.readonlyCode, { when: () => true });
    disabled(path.disabledCode, { when: () => true });
  });
  private readonly allSections: DocsPageSection[] = [
    { id: 'text', label: 'Text' },
    { id: 'email', label: 'Email' },
    { id: 'search', label: 'Search' },
    { id: 'url', label: 'URL' },
    { id: 'telephone', label: 'Telephone' },
    { id: 'icons', label: 'Icons' },
    { id: 'clearable', label: 'Clearable' },
    { id: 'readonly', label: 'Readonly' },
    { id: 'disabled', label: 'Disabled' },
    { id: 'character-count', label: 'Character Count' },
    { id: 'key-filter-numeric', label: 'Numeric Filter' },
    { id: 'key-filter-alpha', label: 'Alphabetic Filter' },
    { id: 'key-filter-alphanum', label: 'Alphanumeric Filter' },
    { id: 'key-filter-custom', label: 'Custom Filter' },
    { id: 'mask-phone', label: 'Phone Mask' },
    { id: 'mask-date', label: 'Date Mask' },
    { id: 'mask-product', label: 'Product Code Mask' },
    { id: 'validation', label: 'Validation' },
    { id: 'otp', label: 'OTP' }
  ];

  protected readonly pageTitle = computed(() => ({
    otp: 'OTP',
    'key-filter': 'Key Filter',
    mask: 'Input Mask'
  }[this.routeSection] ?? 'Input'));

  protected readonly pageDescription = computed(() => ({
    otp: 'One-time passcode entry with paste, masking, readonly, and disabled states.',
    'key-filter': 'Character-level filtering for numeric, alphabetic, alphanumeric, and custom input rules.',
    mask: 'Pattern-based text entry that keeps stored and displayed values predictable.'
  }[this.routeSection] ?? 'Signal-form text inputs for basic fields, icons, helper text, readonly, disabled, and invalid states.'));

  protected readonly sections = computed<DocsPageSection[]>(() => this.allSections.filter(section => this.isActive(section.id)));


  protected isActive(section: string): boolean {
    if (this.routeSection === 'input') {
      return section !== 'otp';
    }

    if (this.routeSection === 'key-filter') {
      return section.startsWith('key-filter-');
    }

    if (this.routeSection === 'mask') {
      return section.startsWith('mask-');
    }

    return this.routeSection === section || this.routeSection === 'all';
  }

  protected showValidation(): void {
    this.demoForm().markAsTouched();
  }
}
