import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { form } from '@angular/forms/signals';
import {
  UiBadgeComponent,
  UiEmptyStateComponent,
  UiInlineBannerComponent,
  UiRatingComponent,
  UiSegmentedControlComponent,
  UiSpinnerComponent,
  UiTransferListComponent
} from '@vertexng/design-system';

@Component({
  standalone: true,
  imports: [UiBadgeComponent, UiEmptyStateComponent, UiInlineBannerComponent, UiRatingComponent, UiSegmentedControlComponent, UiSpinnerComponent, UiTransferListComponent],
  template: `
    <ui-segmented-control [control]="fields.mode" [options]="modes" label="View mode" />
    <ui-rating [control]="fields.rating" label="Quality" />
    <ui-transfer-list [control]="fields.assignees" [options]="people" />
    <ui-badge severity="success">Ready</ui-badge>
    <ui-spinner label="Loading records" [showLabel]="true" />
    <ui-empty-state title="No records" description="Adjust your filters." />
    <ui-inline-banner title="Saved" severity="success" [dismissible]="true" (dismiss)="dismissed.set(true)" />
  `
})
class NewComponentsHost {
  readonly model = signal({ mode: 'grid', rating: 2, assignees: ['a'] });
  readonly fields = form(this.model);
  readonly modes = [{ label: 'Grid', value: 'grid' }, { label: 'List', value: 'list' }];
  readonly people = [{ id: 'a', label: 'Aarav' }, { id: 'b', label: 'Maya' }];
  readonly dismissed = signal(false);
}

describe('new design-system components', () => {
  beforeEach(() => TestBed.configureTestingModule({ imports: [NewComponentsHost] }));

  it('writes segmented and rating selections to Signal Forms fields', () => {
    const fixture = TestBed.createComponent(NewComponentsHost);
    fixture.detectChanges();
    const listMode = [...fixture.nativeElement.querySelectorAll('mat-button-toggle button')]
      .find((button: HTMLButtonElement) => button.textContent?.includes('List')) as HTMLButtonElement;
    listMode.click();
    const ratingButtons = fixture.nativeElement.querySelectorAll('ui-rating button[role="radio"]') as NodeListOf<HTMLButtonElement>;
    ratingButtons[3].click();
    fixture.detectChanges();
    expect(fixture.componentInstance.model().mode).toBe('list');
    expect(fixture.componentInstance.model().rating).toBe(4);
  });

  it('moves selected transfer items and exposes accessible status primitives', () => {
    const fixture = TestBed.createComponent(NewComponentsHost);
    fixture.detectChanges();
    const available = fixture.nativeElement.querySelector('ul[aria-label="Available items"] input') as HTMLInputElement;
    available.click();
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('button[aria-label="Move selected to chosen"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.componentInstance.model().assignees).toEqual(['a', 'b']);
    expect(fixture.nativeElement.querySelector('ui-spinner [role="status"]')?.getAttribute('aria-label')).toBe('Loading records');
    expect(fixture.nativeElement.querySelector('ui-empty-state section')?.textContent).toContain('No records');
  });

  it('emits inline banner dismissal', () => {
    const fixture = TestBed.createComponent(NewComponentsHost);
    fixture.detectChanges();
    (fixture.nativeElement.querySelector('button[aria-label="Dismiss message"]') as HTMLButtonElement).click();
    expect(fixture.componentInstance.dismissed()).toBeTrue();
  });
});
