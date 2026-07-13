import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import { UiInputNumberComponent } from '@vertexng/design-system/material/forms/ui-number/ui-number.component';
import { UiColorPickerComponent } from '@vertexng/design-system/material/forms/ui-color-picker/ui-color-picker.component';
import { UiDateRangeComponent, type UiDateRangeValue } from '@vertexng/design-system/material/forms/ui-date-range/ui-date-range.component';
import { UiOtpComponent } from '@vertexng/design-system/material/forms/ui-otp/ui-otp.component';
import { UiSliderComponent } from '@vertexng/design-system/material/forms/ui-slider/ui-slider.component';
import { UiSelectSearchComponent, UiSelectSearchValue } from '@vertexng/design-system/material/forms/ui-select-search/ui-select-search.component';
import { DesignSystem } from '@vertexng/design-system-types/mapper/DesignSystem';
import { UiPhoneInputComponent, phoneNumberValidationError } from '@vertexng/design-system/material/forms/ui-phone-input/ui-phone-input.component';
import { UiFilterComponent, type UiFilterConfig, type UiFilterValues } from '@vertexng/design-system/material/forms/ui-filter/ui-filter.component';
import { IconRegistry } from '@vertexng/design-system';

@Component({
  standalone: true,
  imports: [UiColorPickerComponent, UiDateRangeComponent, UiFilterComponent, UiInputNumberComponent, UiOtpComponent, UiPhoneInputComponent, UiSelectSearchComponent, UiSliderComponent],
  template: `
    <ui-input-number
      [control]="fields.temperature"
      [min]="-40"
      [max]="120"
      [step]="0.5"
      [minFractionDigits]="1"
      [maxFractionDigits]="1"
      label="Temperature"
    />
    <ui-otp [control]="fields.otp" [length]="6" label="Verification Code" />
    <ui-phone-input [control]="fields.phone" defaultCountry="IN" label="Mobile" />
    <ui-select-search [selectionControl]="fields.searchScope" [searchControl]="fields.searchText" [options]="scopeOptions" (valueChange)="lastSearch.set($event)" />
    <ui-date-range [control]="fields.reportingRange" [normalizeOrder]="true" />
    <ui-color-picker [control]="fields.color" />
    <ui-filter [configs]="filterConfigs" (filtersSubmitted)="lastFilters.set($event)" />
    <ui-slider
      [range]="true"
      [startControl]="fields.budgetStart"
      [endControl]="fields.budgetEnd"
      [min]="0"
      [max]="100000"
      [step]="5000"
      label="Budget"
    />
    <ui-select-search [selectionControl]="fields.searchScope" [searchControl]="fields.searchText" [options]="scopeOptions" (valueChange)="lastSearch.set($event)" />
    <ui-date-range [control]="fields.reportingRange" [normalizeOrder]="true" />
    <ui-color-picker [control]="fields.color" />
    <ui-slider
      [control]="fields.approvalLimit"
      [min]="0"
      [max]="250000"
      [step]="5000"
      label="Approval"
    />
  `
})
class ComponentRegressionHost {
  readonly model = signal({
    temperature: -4.5,
    otp: '',
    phone: '',
    reportingRange: { begin: null, end: null } as UiDateRangeValue,
    color: '#22C55E',
    searchScope: 'all' as unknown,
    searchText: '',
    budgetStart: 20000,
    budgetEnd: 65000,
    approvalLimit: 75000,
    filterQuery: '',
    filterStatus: null as string | null,
    activeOnly: true
  });
  readonly fields = form(this.model);
  readonly scopeOptions = [{ label: 'All', value: 'all' }, { label: 'Patients', value: 'patients' }];
  readonly lastSearch = signal<UiSelectSearchValue | null>(null);
  readonly lastFilters = signal<UiFilterValues | null>(null);
  readonly filterConfigs: readonly UiFilterConfig[] = [
    { key: 'query', kind: 'search', control: this.fields.filterQuery, label: 'Filter query', defaultValue: '' },
    { key: 'status', kind: 'select', control: this.fields.filterStatus, label: 'Filter status', options: [{ label: 'Open', value: 'open' }] },
    { key: 'activeOnly', kind: 'checkbox', control: this.fields.activeOnly, label: 'Active only', defaultValue: true }
  ];
}

describe('component interaction regressions', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [ComponentRegressionHost] });
  });

  it('keeps a trailing decimal draft until the number field blurs', () => {
    const fixture = TestBed.createComponent(ComponentRegressionHost);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('ui-input-number input') as HTMLInputElement;

    input.focus();
    input.value = '-4.';
    input.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'deleteContentBackward' }));
    fixture.detectChanges();

    expect(input.value).toBe('-4.');
    expect(input.selectionStart).toBe(3);

    input.dispatchEvent(new FocusEvent('blur', { bubbles: true }));
    fixture.detectChanges();
    expect(input.value).toBe('-4.0');
  });

  it('does not replace the final character of a completed OTP', () => {
    const fixture = TestBed.createComponent(ComponentRegressionHost);
    fixture.detectChanges();
    const inputs = [...fixture.nativeElement.querySelectorAll('ui-otp input')] as HTMLInputElement[];

    for (const [index, character] of [...'123456'].entries()) {
      inputs[index].value = character;
      inputs[index].dispatchEvent(new InputEvent('input', { bubbles: true, data: character, inputType: 'insertText' }));
      fixture.detectChanges();
    }

    inputs[5].dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: '7', cancelable: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.model().otp).toBe('123456');
  });

  it('initializes large slider values after applying their bounds', () => {
    const fixture = TestBed.createComponent(ComponentRegressionHost);
    fixture.detectChanges();
    const sliders = [...fixture.nativeElement.querySelectorAll('input[type="range"]')] as HTMLInputElement[];

    expect(sliders.map(slider => slider.value)).toEqual(['20000', '65000', '75000']);
  });
  it('stores international telephone input as E.164 and validates it strictly', () => {
    const fixture = TestBed.createComponent(ComponentRegressionHost);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('ui-phone-input input[type="tel"]') as HTMLInputElement;

    input.value = '9876543210';
    input.dispatchEvent(new InputEvent('input', { bubbles: true, data: '0', inputType: 'insertText' }));
    fixture.detectChanges();

    expect(fixture.componentInstance.model().phone).toBe('+919876543210');
    expect(phoneNumberValidationError('+919876543210')).toBeUndefined();
    expect(phoneNumberValidationError('123', 'IN')?.kind).toBe('phone');
  });

  it('normalizes reverse date ranges and synchronizes color values', () => {
    const fixture = TestBed.createComponent(ComponentRegressionHost);
    fixture.detectChanges();
    const rangeTrigger = fixture.nativeElement.querySelector('ui-date-range .ui-date-range__trigger') as HTMLButtonElement;
    rangeTrigger.click();
    fixture.detectChanges();
    expect(document.querySelector('.mat-datepicker-content')).not.toBeNull();
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    const dates = [...fixture.nativeElement.querySelectorAll('ui-date-range input')] as HTMLInputElement[];
    dates[0].value = '12/31/2026';
    dates[0].dispatchEvent(new Event('input', { bubbles: true }));
    dates[0].dispatchEvent(new Event('change', { bubbles: true }));
    dates[1].value = '01/01/2026';
    dates[1].dispatchEvent(new Event('input', { bubbles: true }));
    dates[1].dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
    const { begin: start, end } = fixture.componentInstance.model().reportingRange;
    expect([start?.getFullYear(), start?.getMonth(), start?.getDate()]).toEqual([2026, 0, 1]);
    expect([end?.getFullYear(), end?.getMonth(), end?.getDate()]).toEqual([2026, 11, 31]);
    const colorHost = fixture.nativeElement.querySelector('ui-color-picker') as HTMLElement;
    const openButton = colorHost.querySelector('.ui-color-picker-open-button') as HTMLButtonElement;
    openButton.click();
    fixture.detectChanges();
    expect(colorHost.querySelector('canvas')).not.toBeNull();

    const color = colorHost.querySelector('.ui-color-picker-hex-input') as HTMLInputElement;
    color.value = '#123456';
    color.dispatchEvent(new InputEvent('input', { bubbles: true, data: '6', inputType: 'insertText' }));
    fixture.detectChanges();
    (colorHost.querySelector('.ui-color-picker-ok-button') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.componentInstance.model().color).toBe('#123456');

    openButton.click();
    fixture.detectChanges();
    const cancelledDraft = colorHost.querySelector('.ui-color-picker-hex-input') as HTMLInputElement;
    cancelledDraft.value = '#abcdef';
    cancelledDraft.dispatchEvent(new InputEvent('input', { bubbles: true, data: 'f', inputType: 'insertText' }));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();
    expect(fixture.componentInstance.model().color).toBe('#123456');
    expect(colorHost.querySelector('.ui-color-picker-panel')).toBeNull();
  });
  it('emits a combined select-search value and maps typed option metadata', () => {
    const fixture = TestBed.createComponent(ComponentRegressionHost);
    fixture.detectChanges();
    const input = fixture.nativeElement.querySelector('ui-select-search ui-input input') as HTMLInputElement;
    input.value = 'smith';
    input.dispatchEvent(new InputEvent('input', { bubbles: true, data: 'h', inputType: 'insertText' }));
    fixture.detectChanges();
    expect(fixture.componentInstance.lastSearch()).toEqual({ selection: 'all', searchText: 'smith' });

    const options = DesignSystem.toAutocomplete([{ code: 7, name: 'Cardiology', disabled: true }], {
      id: 'code', label: 'name', icon: () => 'heart', disabled: 'disabled'
    });
    expect(options[0]).toEqual(jasmine.objectContaining({ id: 7, label: 'Cardiology', icon: 'heart', disabled: true }));
  });
  it('resolves semantic icon names through the local Lucide asset registry', () => {
    const registry = TestBed.inject(IconRegistry);

    expect(registry.path('search')).toBe('assets/design-system/icons/search.svg');
    expect(registry.path('save')).toBe('assets/design-system/lucide/save.svg');
    expect(registry.path('info-circle')).toBe('assets/design-system/lucide/info.svg');
  });

  it('submits and resets config-driven Signal Forms filters', () => {
    const fixture = TestBed.createComponent(ComponentRegressionHost);
    fixture.detectChanges();
    const filter = fixture.nativeElement.querySelector('ui-filter') as HTMLElement;
    const query = filter.querySelector('ui-input input') as HTMLInputElement;
    query.value = 'invoice';
    query.dispatchEvent(new InputEvent('input', { bubbles: true, data: 'e', inputType: 'insertText' }));
    fixture.detectChanges();
    const buttons = [...filter.querySelectorAll('button')] as HTMLButtonElement[];
    buttons.find(button => button.getAttribute('aria-label') === 'Apply filters')?.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.lastFilters()).toEqual(jasmine.objectContaining({ query: 'invoice', activeOnly: true }));

    buttons.find(button => button.getAttribute('aria-label') === 'Reset')?.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.model().filterQuery).toBe('');
    expect(fixture.componentInstance.model().activeOnly).toBeTrue();
  });
});
