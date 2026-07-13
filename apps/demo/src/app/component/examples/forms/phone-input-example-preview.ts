export const UIPhoneInputExampleTemplate = {
  basic: {
    html: `<ui-phone-input [control]="demoForm.mobile" defaultCountry="US" label="Mobile number" hint="Stored as an E.164 value" />`,
    ts: `protected readonly model = signal({ mobile: '' });\nprotected readonly demoForm = form(this.model);`
  },
  preferred: {
    html: `<ui-phone-input [control]="demoForm.support" defaultCountry="IN" [preferredCountries]="['IN', 'US', 'GB']" label="Support number" />`,
    ts: `protected readonly model = signal({ support: '+919876543210' });\nprotected readonly demoForm = form(this.model);`
  },
  restricted: {
    html: `<ui-phone-input [control]="demoForm.regional" [onlyCountries]="['US', 'CA', 'MX']" label="North America number" />`,
    ts: `protected readonly model = signal({ regional: '' });\nprotected readonly demoForm = form(this.model);`
  }
} as const;