import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { disabled, form, FormField, readonly as readonlyField, required, requiredError, validate } from '@angular/forms/signals';
import { UiAutocompleteComponent } from '@vertexng/design-system/material/forms/ui-autocomplete/ui-autocomplete.component';
import {
  UIAutocompleteOption,
  UIAutocompleteSelection
} from '@vertexng/design-system-types/interface/UIAutocompleteOption';
import { DesignSystem } from '@vertexng/design-system-types/mapper/DesignSystem';
import { DocsPageComponent, DocsPageSection } from '../docs-page/docs-page.component';
import { ExamplePreviewComponent } from '../shared/example-preview.component';
import { ExamplesLayoutComponent } from '../shared/examples-layout.component';
import { UIAutocompleteExampleTemplate } from './autocomplete-example-preview';

interface DirectoryOption extends UIAutocompleteOption {
  name: string;
  team: string;
  locked?: boolean;
}

interface PersonDirectoryRecord extends Record<string, unknown> {
  id: number | string;
  name: string;
  team: string;
  email?: string;
  description?: string;
  group?: string;
  icon: string;
  disabled?: boolean;
}

interface AutocompleteModel {
  assignee: UIAutocompleteSelection;
  emptyAssignee: UIAutocompleteSelection;
  reviewers: UIAutocompleteSelection;
  selectedReviewers: UIAutocompleteSelection;
  groupedAssignee: UIAutocompleteSelection;
  customAssignee: UIAutocompleteSelection;
  virtualAssignee: UIAutocompleteSelection;
  minLengthAssignee: UIAutocompleteSelection;
  loadingAssignee: UIAutocompleteSelection;
  readonlyAssignee: UIAutocompleteSelection;
  disabledAssignee: UIAutocompleteSelection;
}

@Component({
  selector: 'app-autocomplete-examples',
  standalone: true,
  imports: [DocsPageComponent, FormField, UiAutocompleteComponent, ExamplePreviewComponent, ExamplesLayoutComponent],
  template: `
    <app-docs-page
      kicker="Forms"
      title="Autocomplete"
      description="Single, multiple, grouped, and stateful autocomplete variants backed by Angular signal forms."
      [sections]="sections"
    >
      <app-examples-layout [columns]="2"
        id="basic"
        kicker="Examples"
        title="Basic"
        description="Required single selection, clear support, empty state, and route-visible events."
      >
                <app-example-preview title="Assignee" description="Required single selection, clear support, empty state, and route-visible events." [htmlCode]="examples.autocomplete1Item1.html" [tsCode]="examples.autocomplete1.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-autocomplete
            [formField]="demoForm.assignee"
            [options]="peopleOptions"
            [dropdown]="true"
            [completeOnFocus]="true"
            label="Assignee"
            placeholder="Search people"
            hint="Required selection with clear support"
            requiredMessage="Select an assignee"
            (search)="recordSearch('Assignee', $event)"
            (selectionChange)="recordSingle('Assignee', $event)"
            (select)="recordSingle('Selected', $event)"
            (clear)="recordSingle('Assignee cleared', null)"
            (onFocus)="recordFocus('Assignee focus')"
            (onBlur)="recordFocus('Assignee blur')"
            />
          </div>
        </app-example-preview>

        <app-example-preview title="Empty State" description="Required single selection, clear support, empty state, and route-visible events." [htmlCode]="examples.autocomplete1Item2.html" [tsCode]="examples.autocomplete1.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-autocomplete
            [formField]="demoForm.emptyAssignee"
            [options]="emptyPeopleOptions"
            [dropdown]="true"
            [completeOnFocus]="true"
            emptyMessage="No people match this search"
            label="Empty State"
            placeholder="Search unavailable people"
            hint="Disabled empty-option messaging"
            (search)="recordSearch('Empty state', $event)"
            />
          </div>
        </app-example-preview>
      </app-examples-layout>

      <app-examples-layout [columns]="2"
        id="multiple"
        kicker="Examples"
        title="Multiple"
        description="Required chip selection, chip summary labels, unselect events, and disabled options."
      >
                <app-example-preview title="Required Reviewers" description="Required chip selection, chip summary labels, unselect events, and disabled options." [htmlCode]="examples.autocomplete2Item1.html" [tsCode]="examples.autocomplete2.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-autocomplete
            [formField]="demoForm.reviewers"
            [options]="peopleOptions"
            [multiple]="true"
            [dropdown]="true"
            [completeOnFocus]="true"
            [maxSelectedLabels]="2"
            selectedItemsLabel="+{0} more reviewers"
            label="Required Reviewers"
            placeholder="Add reviewers"
            hint="At least one reviewer is required"
            requiredMessage="Select at least one reviewer"
            (search)="recordSearch('Reviewers', $event)"
            (selectionChange)="recordMulti('Reviewers', $event)"
            (select)="recordMulti('Reviewer selected', $event)"
            (unselect)="recordUnselect($event)"
            (clear)="recordMulti('Reviewers cleared', [])"
            />
          </div>
        </app-example-preview>

        <app-example-preview title="Selected Reviewers" description="Required chip selection, chip summary labels, unselect events, and disabled options." [htmlCode]="examples.autocomplete2Item2.html" [tsCode]="examples.autocomplete2.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-autocomplete
            [formField]="demoForm.selectedReviewers"
            [options]="peopleOptions"
            [multiple]="true"
            [dropdown]="true"
            [completeOnFocus]="true"
            [maxSelectedLabels]="2"
            selectedItemsLabel="+{0} more selected"
            label="Selected Reviewers"
            placeholder="Add more reviewers"
            hint="Preselected chips demonstrate summary overflow"
            (selectionChange)="recordMulti('Selected reviewers', $event)"
            (unselect)="recordUnselect($event)"
            />
          </div>
        </app-example-preview>
      </app-examples-layout>

      <app-examples-layout [columns]="2"
        id="advanced"
        kicker="Examples"
        title="Advanced States"
        description="Grouped suggestions, custom option keys, minimum query guidance, loading, readonly, and disabled states."
      >
                <app-example-preview title="Grouped Directory" description="Grouped suggestions, custom option keys, minimum query guidance, loading, readonly, and disabled states." [htmlCode]="examples.autocomplete3Item1.html" [tsCode]="examples.autocomplete3.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-autocomplete
            [formField]="demoForm.groupedAssignee"
            [options]="groupedPeopleOptions"
            [dropdown]="true"
            [completeOnFocus]="true"
            label="Grouped Directory"
            placeholder="Search people or teams"
            hint="Suggestions are grouped by department"
            (selectionChange)="recordSingle('Grouped directory', $event)"
            />
          </div>
        </app-example-preview>

        <app-example-preview title="Custom Option Keys" description="Grouped suggestions, custom option keys, minimum query guidance, loading, readonly, and disabled states." [htmlCode]="examples.autocomplete3Item2.html" [tsCode]="examples.autocomplete3.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-autocomplete
            [formField]="demoForm.customAssignee"
            [options]="directoryOptions"
            optionLabel="name"
            optionDescription="team"
            optionDisabled="locked"
            [dropdown]="true"
            [completeOnFocus]="true"
            label="Custom Option Keys"
            placeholder="Search directory records"
            hint="Uses name, team, and locked option keys"
            (selectionChange)="recordSingle('Custom option', $event)"
            />
          </div>
        </app-example-preview>

        <app-example-preview title="Virtual Directory" description="Grouped suggestions, custom option keys, minimum query guidance, loading, readonly, and disabled states." [htmlCode]="examples.autocomplete3Item3.html" [tsCode]="examples.autocomplete3.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-autocomplete
            [formField]="demoForm.virtualAssignee"
            [options]="largeDirectoryOptions"
            [dropdown]="true"
            [completeOnFocus]="true"
            [virtualScroll]="true"
            [virtualScrollItemSize]="44"
            label="Virtual Directory"
            placeholder="Search 250 employees"
            hint="Virtualized ungrouped suggestion panel"
            (selectionChange)="recordSingle('Virtual directory', $event)"
            />
          </div>
        </app-example-preview>

        <app-example-preview title="Minimum Query" description="Grouped suggestions, custom option keys, minimum query guidance, loading, readonly, and disabled states." [htmlCode]="examples.autocomplete3Item4.html" [tsCode]="examples.autocomplete3.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-autocomplete
            [formField]="demoForm.minLengthAssignee"
            [options]="peopleOptions"
            [minQueryLength]="2"
            [delay]="0"
            label="Minimum Query"
            placeholder="Type at least 2 characters"
            hint="Panel waits for a useful search term"
            (search)="recordSearch('Minimum query', $event)"
            />
          </div>
        </app-example-preview>

        <app-example-preview title="Loading State" description="Grouped suggestions, custom option keys, minimum query guidance, loading, readonly, and disabled states." [htmlCode]="examples.autocomplete3Item5.html" [tsCode]="examples.autocomplete3.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-autocomplete
            [formField]="demoForm.loadingAssignee"
            [options]="emptyPeopleOptions"
            [loading]="true"
            [dropdown]="true"
            [completeOnFocus]="true"
            label="Loading State"
            placeholder="Loading remote users"
            loadingMessage="Fetching remote users"
            />
          </div>
        </app-example-preview>

        <app-example-preview title="Readonly Assignee" description="Grouped suggestions, custom option keys, minimum query guidance, loading, readonly, and disabled states." [htmlCode]="examples.autocomplete3Item6.html" [tsCode]="examples.autocomplete3.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-autocomplete
            [formField]="demoForm.readonlyAssignee"
            [options]="peopleOptions"
            [dropdown]="true"
            label="Readonly Assignee"
            hint="Signal Forms readonly state"
            />
          </div>
        </app-example-preview>

        <app-example-preview title="Disabled Assignee" description="Grouped suggestions, custom option keys, minimum query guidance, loading, readonly, and disabled states." [htmlCode]="examples.autocomplete3Item7.html" [tsCode]="examples.autocomplete3.ts">
          <div preview class="example-preview example-preview--wrap">
            <ui-autocomplete
            [formField]="demoForm.disabledAssignee"
            [options]="peopleOptions"
            [dropdown]="true"
            label="Disabled Assignee"
            hint="Signal Forms disabled state"
            />
          </div>
        </app-example-preview>
      </app-examples-layout>
    </app-docs-page>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AutocompleteExamplesComponent {
  protected readonly examples = UIAutocompleteExampleTemplate;

  protected readonly singleEvent = signal('none');
  protected readonly multiEvent = signal('none');
  protected readonly searchEvent = signal('not requested');
  protected readonly focusEvent = signal('idle');

  private readonly peopleDirectory: PersonDirectoryRecord[] = [
    { id: 1, name: 'Aarav Shah', team: 'Product', email: 'aarav@example.com', icon: 'user' },
    { id: 2, name: 'Maya Patel', team: 'Design', email: 'maya@example.com', icon: 'user' },
    { id: 3, name: 'Noah Williams', team: 'Engineering', email: 'noah@example.com', icon: 'code' },
    { id: 4, name: 'Sophia Lee', team: 'Operations', email: 'sophia@example.com', icon: 'briefcase' },
    {
      id: 5,
      name: 'Enterprise Risk And Compliance Coordination Owner With Extended Directory Label',
      team: 'Risk',
      description: 'Long option label sample',
      icon: 'shield'
    },
    { id: 6, name: 'Ishan Mehta', team: 'Inactive account', icon: 'lock', disabled: true }
  ];

  private readonly groupedPeopleDirectory: PersonDirectoryRecord[] = [
    { id: 'product-aarav', name: 'Aarav Shah', team: 'Product owner', group: 'Product', icon: 'user' },
    { id: 'product-research', name: 'Product Research Queue', team: 'Shared delivery queue', group: 'Product', icon: 'users' },
    { id: 'design-maya', name: 'Maya Patel', team: 'UX lead', group: 'Design', icon: 'palette' },
    { id: 'engineering-noah', name: 'Noah Williams', team: 'Platform engineer', group: 'Engineering', icon: 'code' },
    { id: 'ops-sophia', name: 'Sophia Lee', team: 'Operations manager', group: 'Operations', icon: 'briefcase' }
  ];

  protected readonly model = signal<AutocompleteModel>({
    assignee: null,
    emptyAssignee: null,
    reviewers: [],
    selectedReviewers: [
      { id: 1, value: 'Aarav Shah', description: 'Product - aarav@example.com', icon: 'user' },
      { id: 2, value: 'Maya Patel', description: 'Design - maya@example.com', icon: 'user' },
      { id: 3, value: 'Noah Williams', description: 'Engineering - noah@example.com', icon: 'code' }
    ],
    groupedAssignee: null,
    customAssignee: null,
    virtualAssignee: null,
    minLengthAssignee: null,
    loadingAssignee: null,
    readonlyAssignee: { id: 2, value: 'Maya Patel', description: 'Design - maya@example.com', icon: 'user' },
    disabledAssignee: { id: 4, value: 'Sophia Lee', description: 'Operations - sophia@example.com', icon: 'briefcase' }
  });

  protected readonly demoForm = form(this.model, path => {
    required(path.assignee, { message: 'Select an assignee' });
    validate(path.assignee, ({ value }) => value() ? undefined : requiredError({ message: 'Select an assignee' }));
    required(path.reviewers, { message: 'Select at least one reviewer' });
    validate(path.reviewers, ({ value }) => {
      const reviewers = value();
      return Array.isArray(reviewers) && reviewers.length
        ? undefined
        : requiredError({ message: 'Select at least one reviewer' });
    });
    readonlyField(path.readonlyAssignee, { when: () => true });
    disabled(path.disabledAssignee, { when: () => true });
  });

  protected readonly singleStatus = computed(() => {
    const model = this.model();
    return `Assignee: ${this.formatSelection(model.assignee)} | Empty: ${this.formatSelection(model.emptyAssignee)}`;
  });

  protected readonly multiStatus = computed(() => {
    const model = this.model();
    return `Reviewers: ${this.formatSelection(model.reviewers)} | Selected: ${this.formatSelection(model.selectedReviewers)}`;
  });

  protected readonly advancedStatus = computed(() => {
    const model = this.model();
    return `Grouped: ${this.formatSelection(model.groupedAssignee)} | Custom: ${this.formatSelection(model.customAssignee)} | Virtual: ${this.formatSelection(model.virtualAssignee)} | Min query: ${this.formatSelection(model.minLengthAssignee)}`;
  });

  protected readonly peopleOptions: UIAutocompleteOption[] = DesignSystem.toAutocomplete(this.peopleDirectory, {
    id: 'id',
    label: 'name',
    value: 'name',
    description: person => person.description ?? (person.email ? `${person.team} - ${person.email}` : person.team),
    icon: 'icon',
    disabled: 'disabled'
  });

  protected readonly emptyPeopleOptions: UIAutocompleteOption[] = [];

  protected readonly groupedPeopleOptions: UIAutocompleteOption[] = DesignSystem.toAutocomplete(this.groupedPeopleDirectory, {
    id: 'id',
    label: 'name',
    value: 'name',
    description: 'team',
    group: 'group',
    icon: 'icon'
  });

  protected readonly directoryOptions: DirectoryOption[] = [
    { id: 'dir-1', value: 'aarav', name: 'Aarav Shah', team: 'Product leadership', icon: 'user' },
    { id: 'dir-2', value: 'maya', name: 'Maya Patel', team: 'Design systems', icon: 'palette' },
    { id: 'dir-3', value: 'noah', name: 'Noah Williams', team: 'Platform engineering', icon: 'code' },
    { id: 'dir-4', value: 'archive', name: 'Archived Service Account', team: 'Locked directory record', icon: 'lock', locked: true }
  ];

  protected readonly largeDirectoryOptions: UIAutocompleteOption[] = DesignSystem.toAutocomplete(
    Array.from({ length: 250 }, (_, index): PersonDirectoryRecord => {
      const number = index + 1;
      const team = ['Product', 'Design', 'Engineering', 'Operations', 'Risk'][index % 5];
      return {
        id: `employee-${number}`,
        name: `Employee ${number.toString().padStart(3, '0')}`,
        team,
        description: `${team} directory record`,
        icon: index % 5 === 2 ? 'code' : 'user'
      };
    }),
    {
      id: 'id',
      label: 'name',
      value: 'name',
      description: 'description',
      icon: 'icon'
    }
  );

  protected readonly sections: DocsPageSection[] = [
    { id: 'basic', label: 'Basic' },
    { id: 'multiple', label: 'Multiple' },
    { id: 'advanced', label: 'Advanced' }
  ];

  protected showValidation(): void {
    this.demoForm().markAsTouched();
    this.demoForm.assignee().markAsTouched();
    this.demoForm.reviewers().markAsTouched();
    this.singleEvent.set('validation requested');
    this.multiEvent.set('validation requested');
  }

  protected recordSingle(scope: string, value: UIAutocompleteSelection): void {
    this.singleEvent.set(`${scope}: ${this.formatSelection(value)}`);
  }

  protected recordMulti(scope: string, value: UIAutocompleteSelection): void {
    this.multiEvent.set(`${scope}: ${this.formatSelection(value)}`);
  }

  protected recordUnselect(value: UIAutocompleteOption): void {
    this.multiEvent.set(`Removed: ${this.formatOption(value)}`);
  }

  protected recordSearch(scope: string, query: string): void {
    this.searchEvent.set(`${scope}: "${query || 'empty'}"`);
  }

  protected recordFocus(value: string): void {
    this.focusEvent.set(value);
  }

  private formatSelection(value: UIAutocompleteSelection): string {
    if (Array.isArray(value)) {
      return value.length ? value.map(option => this.formatOption(option)).join(', ') : 'empty';
    }

    return value ? this.formatOption(value) : 'empty';
  }

  private formatOption(option: UIAutocompleteOption): string {
    return option.label ?? String(option.value);
  }
}
