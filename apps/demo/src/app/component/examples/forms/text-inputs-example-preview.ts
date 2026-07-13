export const UITextInputsExampleTemplate = {
  inputs: [
    { id: 'text', title: 'Text Input', description: 'Default input for names and general text.', html: '<ui-input [control]="demoForm.name" label="Full Name" placeholder="Enter your full name" />' },
    { id: 'email', title: 'Email Input', description: 'Email semantics with browser keyboard and autocomplete support.', html: '<ui-input [control]="demoForm.email" type="email" label="Email Address" autocomplete="email" />' },
    { id: 'search', title: 'Search Input', description: 'Search semantics with a leading icon and clear action.', html: '<ui-input [control]="demoForm.search" type="search" [showClear]="true" label="Search" leftIcon="search" />' },
    { id: 'url', title: 'URL Input', description: 'URL semantics with browser keyboard and autocomplete support.', html: '<ui-input [control]="demoForm.website" type="url" label="Website" autocomplete="url" />' },
    { id: 'telephone', title: 'Telephone Input', description: 'Telephone semantics without enforcing a display format.', html: '<ui-input [control]="demoForm.phone" type="tel" label="Phone Number" autocomplete="tel" />' },
    { id: 'icons', title: 'Input Icons', description: 'Leading and trailing icons add context to a field.', html: '<ui-input [control]="demoForm.referenceId" leftIcon="tag" rightIcon="check-circle" label="Reference" />' },
    { id: 'clearable', title: 'Clearable Input', description: 'An accessible clear action appears while the field has a value.', html: '<ui-input [control]="demoForm.clearableReferenceId" [showClear]="true" label="Reference ID" />' },
    { id: 'readonly', title: 'Readonly Input', description: 'Readonly values remain available for focus and review.', html: '<ui-input [control]="demoForm.readonlyName" label="Account Owner" />' },
    { id: 'disabled', title: 'Disabled Input', description: 'Disabled fields are removed from interaction and submission.', html: '<ui-input [control]="demoForm.disabledSearch" label="Archived Search" />' },
    { id: 'character-count', title: 'Character Count', description: 'Maximum length and live character count shown together.', html: '<ui-input [control]="demoForm.code" [maxLength]="10" [showCharacterCount]="true" label="Short Code" />' },
    { id: 'key-filter-numeric', title: 'Numeric Filter', description: 'Accepts digits only during typing and paste.', html: '<ui-input [control]="demoForm.numericCode" keyFilter="int" label="Numeric Code" />' },
    { id: 'key-filter-alpha', title: 'Alphabetic Filter', description: 'Accepts letters and spaces only.', html: '<ui-input [control]="demoForm.alphaCode" keyFilter="alpha" label="Alphabetic Code" />' },
    { id: 'key-filter-alphanum', title: 'Alphanumeric Filter', description: 'Accepts letters and numbers while rejecting punctuation.', html: '<ui-input [control]="demoForm.inviteCode" keyFilter="alphanum" label="Invite Code" />' },
    { id: 'key-filter-custom', title: 'Custom Filter', description: 'Uses a regular expression for uppercase hexadecimal characters.', html: '<ui-input [control]="demoForm.customCode" [keyFilter]="hexFilter" label="Hex Code" />' },
    { id: 'mask-phone', title: 'Phone Mask', description: 'Formats ten digits as a North American phone number.', html: '<ui-input [control]="demoForm.maskedPhone" type="tel" mask="(999) 999-9999" label="Masked Phone" />' },
    { id: 'mask-date', title: 'Date Mask', description: 'Keeps numeric date segments in a predictable layout.', html: '<ui-input [control]="demoForm.maskedDate" inputMode="numeric" mask="99/99/9999" label="Service Date" />' },
    { id: 'mask-product', title: 'Product Code Mask', description: 'Combines alphabetic and numeric slots.', html: '<ui-input [control]="demoForm.maskedProduct" mask="aaa-9999" label="Product Code" />' },
    { id: 'validation', title: 'Validation', description: 'Signal Forms messages appear after the field is touched.', html: '<ui-input [control]="demoForm.validationName" label="Required Name" requiredMessage="Please enter a name" />' }
  ] as const,
  inputTypeScript: `protected readonly model = signal({ name: '', email: '', search: '' });
protected readonly demoForm = form(this.model);`,
  otp: { ts: `protected readonly model = signal({ verificationCode: '' });
protected readonly demoForm = form(this.model, path => {
  required(path.verificationCode, { message: 'Enter the verification code' });
  minLength(path.verificationCode, 6, { message: 'Enter all 6 digits' });
});` },
  otpItem1: { html: `<ui-otp [control]="demoForm.verificationCode" [length]="6" [separatorEvery]="3" label="Verification Code" hint="Paste or type a six digit code" (valueChange)="otpValue.set($event)" (complete)="otpEvent.set('Verification complete: ' + $event)" />` },
  otpItem2: { html: `<ui-otp [control]="demoForm.secureCode" [length]="6" [mask]="true" size="lg" label="Masked OTP" hint="Masked entry for sensitive codes" (complete)="otpEvent.set('Masked code complete')" />` },
  otpItem3: { html: `<ui-otp [control]="demoForm.inviteOtp" [length]="8" [integerOnly]="false" keyFilter="alphanum" [separatorEvery]="4" size="sm" label="Invite Code" hint="Alphanumeric keyFilter supports enterprise invite codes" />` },
  otpItem4: { html: `<ui-otp [control]="demoForm.readonlyCode" [length]="6" label="Readonly OTP" hint="Review-only code" />` },
  otpItem5: { html: `<ui-otp [control]="demoForm.disabledCode" [length]="6" label="Disabled OTP" />` }
} as const;
