import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { form, required } from '@angular/forms/signals';
import { UiAutocompleteComponent } from '@angular-signal-form-design-system/design-system/material/forms/ui-autocomplete/ui-autocomplete.component';
import { UIAutocompleteOption, UIAutocompleteSelection } from '@angular-signal-form-design-system/design-system-types/interface/UIAutocompleteOption';
import { DocsPageComponent, DocsPageSection, DocsPageStat } from '../docs-page/docs-page.component';

interface AutocompleteModel {
  assignee: UIAutocompleteSelection;
  reviewers: UIAutocompleteSelection;
}

@Component({
  selector: 'app-autocomplete-examples',
  standalone: true,
  imports: [DocsPageComponent, UiAutocompleteComponent],
  template: `
    <app-docs-page
      kicker="Forms"
      title="Autocomplete"
      description="Single and multiple autocomplete variants backed by signal-form fields."
      [sections]="sections"
      [stats]="stats"
    >
      <section id="basic" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Examples</span>
          <h2>Basic</h2>
          <p>Required single selection with clear support.</p>
        </div>
        <div class="example-card">
          <ui-autocomplete [control]="demoForm.assignee" [options]="peopleOptions" label="Assignee" placeholder="Search people" />
        </div>
      </section>

      <section id="multiple" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Examples</span>
          <h2>Multiple</h2>
          <p>Chip-based multiple selection.</p>
        </div>
        <div class="example-card">
          <ui-autocomplete [control]="demoForm.reviewers" [options]="peopleOptions" [multiple]="true" label="Reviewers" placeholder="Add reviewers" />
        </div>
      </section>
    </app-docs-page>
  `,
  changeDetection: ChangeDetectionStrategy.Eager
})
export class AutocompleteExamplesComponent {
  protected readonly model = signal<AutocompleteModel>({
    assignee: null,
    reviewers: []
  });

  protected readonly demoForm = form(this.model, path => {
    required(path.assignee, { message: 'Select an assignee' });
  });

  protected readonly peopleOptions: UIAutocompleteOption[] = [
    { id: 1, value: 'Aarav Shah' },
    { id: 2, value: 'Maya Patel' },
    { id: 3, value: 'Noah Williams' },
    { id: 4, value: 'Sophia Lee' },
    { id: 5, value: 'Ishan Mehta' }
  ];

  protected readonly sections: DocsPageSection[] = [
    { id: 'basic', label: 'Basic' },
    { id: 'multiple', label: 'Multiple' }
  ];

  protected readonly stats: DocsPageStat[] = [
    { value: 'Single', label: 'Mode' },
    { value: 'Multi', label: 'Mode' },
    { value: 'Live', label: 'Filter' }
  ];
}
