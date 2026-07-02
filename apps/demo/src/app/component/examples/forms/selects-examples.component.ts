import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { form, required } from '@angular/forms/signals';
import { UiDropdownComponent } from '@angular-signal-form-design-system/design-system/material/forms/ui-dropdown/ui-dropdown.component';
import { UiMultiSelectComponent } from '@angular-signal-form-design-system/design-system/material/forms/ui-multi-select/ui-multi-select.component';
import { UiSelectComponent } from '@angular-signal-form-design-system/design-system/material/forms/ui-select/ui-select.component';
import { TreeNode, UiTreeSelectComponent } from '@angular-signal-form-design-system/design-system/material/forms/ui-tree-select/ui-tree-select.component';
import { DocsPageComponent, DocsPageSection, DocsPageStat } from '../docs-page/docs-page.component';

interface SelectModel {
  country: string | null;
  city: string | null;
  department: string | null;
  categories: string[];
  treeNode: TreeNode | null;
}

@Component({
  selector: 'app-selects-examples',
  standalone: true,
  imports: [DocsPageComponent, UiDropdownComponent, UiMultiSelectComponent, UiSelectComponent, UiTreeSelectComponent],
  template: `
    <app-docs-page
      kicker="Forms"
      title="Selects"
      description="Single select, dropdown compatibility, multi select, disabled state, clearable state, and tree select."
      [sections]="sections"
      [stats]="stats"
    >
      <section id="single" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Examples</span>
          <h2>Single Select</h2>
          <p>Country, clearable city, dropdown, and disabled examples.</p>
        </div>
        <div class="example-card">
          <div class="field-grid">
            <ui-select [control]="demoForm.country" [options]="countryOptions" label="Country" placeholder="Select a country" />
            <ui-select [control]="demoForm.city" [options]="cityOptions" [showClear]="true" label="City (Clearable)" placeholder="Select a city" />
            <ui-dropdown [control]="demoForm.department" [options]="departmentOptions" label="Department" placeholder="Select a department" />
            <ui-select [control]="demoForm.city" [options]="cityOptions" [disabled]="true" label="Disabled Select" placeholder="Cannot select" />
          </div>
        </div>
      </section>

      <section id="multi" class="docs-section">
        <div class="docs-section__header">
          <span class="docs-kicker">Examples</span>
          <h2>Multi & Tree</h2>
          <p>Multiple values and hierarchical option data.</p>
        </div>
        <div class="example-card">
          <div class="field-grid">
            <ui-multi-select [control]="demoForm.categories" [options]="categoryOptions" label="Categories" placeholder="Select categories" />
            <ui-tree-select [control]="demoForm.treeNode" [options]="treeNodes" [showClear]="true" label="Component Tree" placeholder="Select a node" />
          </div>
        </div>
      </section>
    </app-docs-page>
  `,
  changeDetection: ChangeDetectionStrategy.Eager
})
export class SelectsExamplesComponent {
  protected readonly model = signal<SelectModel>({
    country: null,
    city: null,
    department: null,
    categories: [],
    treeNode: null
  });

  protected readonly demoForm = form(this.model, path => {
    required(path.country, { message: 'Select a country' });
    required(path.categories, { message: 'Select at least one category' });
  });

  protected readonly countryOptions = [
    { label: 'United States', value: 'us' },
    { label: 'United Kingdom', value: 'uk' },
    { label: 'Canada', value: 'ca' },
    { label: 'Australia', value: 'au' },
    { label: 'Germany', value: 'de' },
    { label: 'India', value: 'in' }
  ];

  protected readonly cityOptions = [
    { label: 'New York', value: 'ny' },
    { label: 'London', value: 'ldn' },
    { label: 'Toronto', value: 'tor' },
    { label: 'Sydney', value: 'syd' },
    { label: 'Mumbai', value: 'mum' }
  ];

  protected readonly departmentOptions = [
    { label: 'Design', value: 'design' },
    { label: 'Engineering', value: 'engineering' },
    { label: 'Operations', value: 'operations' },
    { label: 'Support', value: 'support' }
  ];

  protected readonly categoryOptions = [
    { label: 'Product', value: 'product' },
    { label: 'Research', value: 'research' },
    { label: 'Platform', value: 'platform' },
    { label: 'Growth', value: 'growth' },
    { label: 'Quality', value: 'quality' }
  ];

  protected readonly treeNodes: TreeNode[] = [
    { key: 'forms', label: 'Forms', children: [{ key: 'input', label: 'Input' }, { key: 'select', label: 'Select' }] },
    { key: 'feedback', label: 'Feedback', children: [{ key: 'message', label: 'Message' }, { key: 'toast', label: 'Toast' }] }
  ];

  protected readonly sections: DocsPageSection[] = [
    { id: 'single', label: 'Single' },
    { id: 'multi', label: 'Multi & Tree' }
  ];

  protected readonly stats: DocsPageStat[] = [
    { value: 'Single', label: 'Select' },
    { value: 'Multi', label: 'Values' },
    { value: 'Tree', label: 'Data' }
  ];
}
