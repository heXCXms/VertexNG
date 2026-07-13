import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { disabled, form, required, requiredError, validate } from '@angular/forms/signals';
import { ActivatedRoute } from '@angular/router';
import { UiDropdownComponent } from '@vertexng/design-system/material/forms/ui-dropdown/ui-dropdown.component';
import { UiMultiSelectComponent } from '@vertexng/design-system/material/forms/ui-multi-select/ui-multi-select.component';
import { UiSelectComponent, UiSelectLazyLoadEvent } from '@vertexng/design-system/material/forms/ui-select/ui-select.component';
import { TreeNode, TreeSelectValue, UiTreeSelectComponent } from '@vertexng/design-system/material/forms/ui-tree-select/ui-tree-select.component';
import { DesignSystem } from '@vertexng/design-system-types/mapper/DesignSystem';
import { DocsPageComponent, DocsPageSection } from '../docs-page/docs-page.component';
import { ExamplePreviewComponent } from '../shared/example-preview.component';
import { ExamplesLayoutComponent } from '../shared/examples-layout.component';
import { UISelectsExampleTemplate } from './selects-example-preview';

interface SelectModel {
  country: string | null;
  groupedCountry: string | null;
  virtualOffice: string | null;
  city: string | null;
  emptyCity: string | null;
  disabledCity: string | null;
  department: string | null;
  departments: string[];
  dropdownChips: string[];
  dropdownEmpty: string | null;
  dropdownDisabled: string | null;
  dropdownRequired: string | null;
  categories: string[];
  limitedCategories: string[];
  disabledCategories: string[];
  treeNode: TreeNode | null;
  treeNodesSelected: TreeNode[];
  disabledTreeNode: TreeNode | null;
}

interface SelectOptionRecord {
  label: string;
  value: string;
  icon: string;
  description: string;
  disabled?: boolean;
}

@Component({
  selector: 'app-selects-examples',
  standalone: true,
  imports: [DocsPageComponent, ExamplePreviewComponent, UiDropdownComponent, UiMultiSelectComponent, UiSelectComponent, UiTreeSelectComponent, ExamplesLayoutComponent],
  template: `
    <app-docs-page
      kicker="Forms"
      [title]="pageTitle()"
      [description]="pageDescription()"
      [sections]="sections()"
    >
      @if (isActive('single') || isActive('dropdown')) {
      <app-examples-layout [columns]="2"
        [id]="isActive('dropdown') ? 'dropdown' : 'single'"
        kicker="Examples"
        [title]="isActive('dropdown') ? 'Dropdown Examples' : 'Single Select'"
        [description]="isActive('dropdown') ? 'Single and multiple dropdown compatibility examples.' : 'Country, clearable city, grouped, virtual, empty, and disabled examples.'"
      >
        <div summary class="example-preview example-preview--wrap">
            <button class="docs-native-button" type="button" (click)="showValidation()">Show validation</button>
            <span class="docs-status-chip">{{ singleStatus() }}</span>
            <span class="docs-status-chip">Select event: {{ selectEvent() }}</span>
            <span class="docs-status-chip">Lazy: {{ lazyEvent() }}</span>
        </div>
        @if (isActive('single')) {
        <app-example-preview title="Country" description="Searchable lazy select with validation and mapped options." [htmlCode]="examples.country.html" [tsCode]="examples.country.ts">
          <div preview class="field-grid">
            <ui-select
              [control]="demoForm.country"
              [options]="countryOptions"
              [filter]="true"
              [lazy]="true"
              label="Country"
              placeholder="Select a country"
              hint="Required field"
              (selectionChange)="recordSelect('Country', $event)"
              (lazyLoad)="recordLazy($event)"
              (clear)="recordSelect('Country cleared', null)"
            />
          </div>
        </app-example-preview>
        }

        @if (isActive('single')) {
        <app-example-preview title="Clearable City" description="Searchable select with a clear action." [htmlCode]="examples.city.html" [tsCode]="examples.city.ts">
          <div preview class="field-grid">
              <ui-select
                [control]="demoForm.city"
                [options]="cityOptions"
                [showClear]="true"
                [filter]="true"
                label="City (Clearable)"
                placeholder="Select a city"
                (selectionChange)="recordSelect('City', $event)"
                (clear)="recordSelect('City cleared', null)"
              />
          </div>
        </app-example-preview>
        <app-example-preview title="Grouped Countries" description="Searchable options organized by region." [htmlCode]="examples.groupedCountry.html" [tsCode]="examples.groupedCountry.ts">
          <div preview class="field-grid">
            <ui-select
              [control]="demoForm.groupedCountry"
              [options]="groupedCountryOptions"
              [filter]="true"
              optionGroupLabel="region"
              optionGroupChildren="countries"
              label="Grouped Countries"
              placeholder="Select by region"
              hint="Grouped option rendering with searchable children"
              (selectionChange)="recordSelect('Grouped country', $event)"
            />
          </div>
        </app-example-preview>
        <app-example-preview title="Virtual Office" description="Virtualized select for a large option collection." [htmlCode]="examples.virtualOffice.html" [tsCode]="examples.virtualOffice.ts">
          <div preview class="field-grid">
            <ui-select
              [control]="demoForm.virtualOffice"
              [options]="virtualOfficeOptions"
              [filter]="true"
              [virtualScroll]="true"
              [virtualScrollItemSize]="44"
              label="Virtual Office"
              placeholder="Select from 250 offices"
              hint="Virtualized ungrouped option panel"
              (selectionChange)="recordSelect('Virtual office', $event)"
            />
          </div>
        </app-example-preview>
        <app-example-preview title="Empty State" description="Select with no available options." [htmlCode]="examples.emptyCity.html" [tsCode]="examples.emptyCity.ts">
          <div preview class="field-grid">
            <ui-select [control]="demoForm.emptyCity" [options]="emptyOptions" [filter]="true" [showClear]="true" emptyMessage="No cities match this filter" label="Empty State" placeholder="No options" />
          </div>
        </app-example-preview>
        <app-example-preview title="Disabled Select" description="Non-interactive select state." [htmlCode]="examples.disabledCity.html" [tsCode]="examples.disabledCity.ts">
          <div preview class="field-grid">
            <ui-select [control]="demoForm.disabledCity" [options]="cityOptions" label="Disabled Select" placeholder="Cannot select" />
          </div>
        </app-example-preview>
        }

        @if (isActive('dropdown')) {
        <app-example-preview title="Department" description="Single searchable and clearable dropdown." [htmlCode]="examples.department.html" [tsCode]="examples.department.ts">
          <div preview class="field-grid">
              <ui-dropdown
                [control]="demoForm.department"
                [options]="departmentOptions"
                [filter]="true"
                [showClear]="true"
                label="Department"
                placeholder="Select a department"
                (selectionChange)="recordSelect('Department', $event)"
                (clear)="recordSelect('Department cleared', null)"
              />
          </div>
        </app-example-preview>
        <app-example-preview title="Dropdown Multiple" description="Multiple department selection with a compact summary." [htmlCode]="examples.departments.html" [tsCode]="examples.departments.ts">
          <div preview class="field-grid">
              <ui-dropdown
                [control]="demoForm.departments"
                [options]="departmentOptions"
                [multiple]="true"
                [filter]="true"
                [maxSelectedLabels]="2"
                selectedItemsLabel="&#123;0&#125; departments selected"
                label="Dropdown Multiple"
                placeholder="Select departments"
                (selectionChange)="recordSelect('Dropdown multiple', $event)"
              />
          </div>
        </app-example-preview>

        <app-example-preview title="Chip Display" description="Multiple selected departments rendered as removable chips." [htmlCode]="examples.dropdownChips.html" [tsCode]="examples.dropdownChips.ts">
          <div preview class="field-grid">
            <ui-dropdown [control]="demoForm.dropdownChips" [options]="departmentOptions" [multiple]="true" [filter]="true" [chipDisplay]="true" [showClear]="true" label="Department Chips" placeholder="Select departments" (selectionChange)="recordSelect('Dropdown chips', $event)" />
          </div>
        </app-example-preview>

        <app-example-preview title="Empty Dropdown" description="Empty option state with a clear message." [htmlCode]="examples.dropdownEmpty.html" [tsCode]="examples.dropdownEmpty.ts">
          <div preview class="field-grid">
            <ui-dropdown [control]="demoForm.dropdownEmpty" [options]="emptyOptions" [filter]="true" emptyMessage="No departments available" label="Empty Dropdown" placeholder="No options" />
          </div>
        </app-example-preview>

        <app-example-preview title="Disabled Dropdown" description="Disabled dropdown with a preserved value." [htmlCode]="examples.dropdownDisabled.html" [tsCode]="examples.dropdownDisabled.ts">
          <div preview class="field-grid">
            <ui-dropdown [control]="demoForm.dropdownDisabled" [options]="cityOptions" label="Disabled Dropdown" placeholder="Unavailable" />
          </div>
        </app-example-preview>

        <app-example-preview title="Required Dropdown" description="Required validation and custom error message." [htmlCode]="examples.dropdownRequired.html" [tsCode]="examples.dropdownRequired.ts">
          <div preview class="field-grid">
            <ui-dropdown [control]="demoForm.dropdownRequired" [options]="departmentOptions" [filter]="true" [required]="true" requiredMessage="Select a required department" label="Required Department" placeholder="Select a department" (selectionChange)="recordSelect('Required dropdown', $event)" />
          </div>
        </app-example-preview>
        }
      </app-examples-layout>
      }

      @if (isActive('multi') || isActive('tree')) {
      <app-examples-layout [columns]="2"
        [id]="isActive('tree') && !isActive('multi') ? 'tree' : 'multi'"
        kicker="Examples"
        [title]="multiTreeTitle()"
        [description]="multiTreeDescription()"
      >
        <div summary class="example-preview example-preview--wrap">
            <span class="docs-status-chip">{{ multiStatus() }}</span>
            <span class="docs-status-chip">{{ treeStatus() }}</span>
            <span class="docs-status-chip">Multi event: {{ multiEvent() }}</span>
            <span class="docs-status-chip">Tree event: {{ treeEvent() }}</span>
        </div>
            @if (isActive('multi')) {
        <app-example-preview title="Categories" description="Required filtered multi-value selection." [htmlCode]="examples.categories.html" [tsCode]="examples.categories.ts">
          <div preview class="field-grid">
            <ui-multi-select
              [control]="demoForm.categories"
              [options]="categoryOptions"
              [filter]="true"
              [showClear]="true"
              display="chip"
              [maxSelectedLabels]="2"
              selectedItemsLabel="&#123;0&#125; categories selected"
              label="Categories"
              placeholder="Select categories"
              hint="Required multi value"
              (selectionChange)="recordMulti('Categories', $event)"
              (clear)="recordMulti('Categories cleared', [])"
            />
          </div>
        </app-example-preview>
        <app-example-preview title="Limited Categories" description="Multi select limited to two values." [htmlCode]="examples.limitedCategories.html" [tsCode]="examples.limitedCategories.ts">
          <div preview class="field-grid">
            <ui-multi-select
              [control]="demoForm.limitedCategories"
              [options]="categoryOptions"
              [selectionLimit]="2"
              [filter]="true"
              label="Limited Categories"
              placeholder="Choose up to two"
              (selectionChange)="recordMulti('Limited categories', $event)"
            />
          </div>
        </app-example-preview>
        <app-example-preview title="Disabled Categories" description="Disabled multi-select state." [htmlCode]="examples.disabledCategories.html" [tsCode]="examples.disabledCategories.ts">
          <div preview class="field-grid">
            <ui-multi-select
              [control]="demoForm.disabledCategories"
              [options]="categoryOptions"
              label="Disabled Categories"
              placeholder="Disabled multi select"
            />
          </div>
        </app-example-preview>
        }
            @if (isActive('tree')) {
        <app-example-preview title="Component Tree" description="Searchable single-node hierarchy selection." [htmlCode]="examples.treeNode.html" [tsCode]="examples.treeNode.ts">
          <div preview class="field-grid">
            <ui-tree-select
              [control]="demoForm.treeNode"
              [options]="treeNodes"
              [filter]="true"
              [showClear]="true"
              label="Component Tree"
              placeholder="Select a node"
              hint="Searchable hierarchy"
              (selectionChange)="recordTree('Tree node', $event)"
              (clear)="recordTree('Tree cleared', null)"
            />
          </div>
        </app-example-preview>
        <app-example-preview title="Tree Multi Select" description="Multiple hierarchical values displayed as chips." [htmlCode]="examples.treeNodes.html" [tsCode]="examples.treeNodes.ts">
          <div preview class="field-grid">
            <ui-tree-select
              [control]="demoForm.treeNodesSelected"
              [options]="treeNodes"
              selectionMode="multiple"
              display="chip"
              [filter]="true"
              [showClear]="true"
              label="Tree Multi Select"
              placeholder="Select nodes"
              (selectionChange)="recordTree('Tree multi', $event)"
              (clear)="recordTree('Tree multi cleared', [])"
            />
          </div>
        </app-example-preview>
        <app-example-preview title="Disabled Tree" description="Disabled hierarchical select state." [htmlCode]="examples.disabledTree.html" [tsCode]="examples.disabledTree.ts">
          <div preview class="field-grid">
            <ui-tree-select
              [control]="demoForm.disabledTreeNode"
              [options]="treeNodes"
              label="Disabled Tree"
              placeholder="Disabled tree select"
            />
          </div>
        </app-example-preview>
        }
      </app-examples-layout>
      }
    </app-docs-page>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class SelectsExamplesComponent {
  protected readonly examples = UISelectsExampleTemplate;
  private readonly route = inject(ActivatedRoute);
  private readonly routeSection = this.normalizeSection(this.route.snapshot.routeConfig?.path);
  protected readonly selectEvent = signal('none');
  protected readonly multiEvent = signal('none');
  protected readonly treeEvent = signal('none');
  protected readonly lazyEvent = signal('not requested');

  protected readonly model = signal<SelectModel>({
    country: null,
    groupedCountry: null,
    virtualOffice: null,
    city: null,
    emptyCity: null,
    disabledCity: 'ny',
    department: null,
    departments: ['design', 'engineering'],
    dropdownChips: ['design', 'operations'],
    dropdownEmpty: null,
    dropdownDisabled: 'ny',
    dropdownRequired: null,
    categories: [],
    limitedCategories: ['product'],
    disabledCategories: ['research'],
    treeNode: null,
    treeNodesSelected: [],
    disabledTreeNode: null
  });

  protected readonly demoForm = form(this.model, path => {
    required(path.country, { message: 'Select a country' });
    required(path.categories, { message: 'Select at least one category' });
    required(path.dropdownRequired, { message: 'Select a required department' });
    validate(path.categories, ({ value }) => value().length ? undefined : requiredError({ message: 'Select at least one category' }));
    disabled(path.disabledCity, { when: () => true });
    disabled(path.dropdownDisabled, { when: () => true });
    disabled(path.disabledCategories, { when: () => true });
    disabled(path.disabledTreeNode, { when: () => true });
  });

  protected readonly singleStatus = computed(() => {
    const model = this.model();
    return `Country: ${model.country ?? 'empty'} | City: ${model.city ?? 'empty'} | Grouped: ${model.groupedCountry ?? 'empty'} | Virtual: ${model.virtualOffice ?? 'empty'} | Department: ${model.department ?? 'empty'}`;
  });

  protected readonly multiStatus = computed(() => {
    const model = this.model();
    return `Categories: ${this.formatArray(model.categories)} | Limited: ${this.formatArray(model.limitedCategories)} | Departments: ${this.formatArray(model.departments)}`;
  });

  protected readonly treeStatus = computed(() => {
    const model = this.model();
    return `Tree: ${this.formatTreeValue(model.treeNode)} | Tree multi: ${this.formatTreeValue(model.treeNodesSelected)}`;
  });

  private readonly countryOptionRecords: SelectOptionRecord[] = [
    { label: 'United States', value: 'us', icon: 'flag', description: 'North America' },
    { label: 'United Kingdom', value: 'uk', icon: 'flag', description: 'Europe' },
    { label: 'Canada', value: 'ca', icon: 'flag', description: 'North America' },
    { label: 'Australia', value: 'au', icon: 'flag', description: 'Oceania' },
    { label: 'Germany', value: 'de', icon: 'flag', description: 'Europe' },
    { label: 'India', value: 'in', icon: 'flag', description: 'Asia' }
  ];

  protected readonly countryOptions = DesignSystem.toSelect(this.countryOptionRecords, {
    label: 'label',
    value: 'value',
    icon: 'icon',
    description: 'description'
  });

  protected readonly groupedCountryOptions = [
    {
      region: 'North America',
      countries: DesignSystem.toSelect(this.countryOptionRecords.filter(option => option.description === 'North America'), {
        label: 'label',
        value: 'value',
        icon: 'icon',
        description: 'description'
      })
    },
    {
      region: 'Europe',
      countries: DesignSystem.toSelect(this.countryOptionRecords.filter(option => option.description === 'Europe'), {
        label: 'label',
        value: 'value',
        icon: 'icon',
        description: 'description'
      })
    },
    {
      region: 'Asia Pacific',
      countries: DesignSystem.toSelect(this.countryOptionRecords.filter(option => option.value === 'au' || option.value === 'in'), {
        label: 'label',
        value: 'value',
        icon: 'icon',
        description: 'description'
      })
    }
  ];

  protected readonly cityOptions = DesignSystem.toSelect([
    { label: 'New York', value: 'ny', icon: 'building', description: 'United States' },
    { label: 'London', value: 'ldn', icon: 'building', description: 'United Kingdom' },
    { label: 'Toronto', value: 'tor', icon: 'building', description: 'Canada' },
    { label: 'Sydney', value: 'syd', icon: 'building', description: 'Australia' },
    { label: 'Mumbai', value: 'mum', icon: 'building', description: 'India' },
    {
      label: 'Auckland Regional Operations Center With Extended Enterprise Label',
      value: 'akl-ops',
      icon: 'building',
      description: 'Long label truncation sample'
    }
  ], {
    label: 'label',
    value: 'value',
    icon: 'icon',
    description: 'description'
  });

  protected readonly emptyOptions: never[] = [];

  protected readonly virtualOfficeOptions = DesignSystem.toSelect(
    Array.from({ length: 250 }, (_, index): SelectOptionRecord => {
      const number = index + 1;
      const region = ['North America', 'Europe', 'Asia Pacific', 'Operations', 'Risk'][index % 5];
      return {
        label: `Office ${number.toString().padStart(3, '0')}`,
        value: `office-${number}`,
        icon: index % 5 === 2 ? 'globe' : 'building',
        description: `${region} directory option`
      };
    }),
    {
      label: 'label',
      value: 'value',
      icon: 'icon',
      description: 'description'
    }
  );

  protected readonly departmentOptions = DesignSystem.toSelect([
    { label: 'Design', value: 'design', icon: 'palette', description: 'Product experience' },
    { label: 'Engineering', value: 'engineering', icon: 'code', description: 'Delivery teams' },
    { label: 'Operations', value: 'operations', icon: 'cog', description: 'Process owners' },
    { label: 'Support', value: 'support', icon: 'life-ring', description: 'Customer care' },
    {
      label: 'Enterprise Risk And Compliance Coordination',
      value: 'risk-compliance',
      icon: 'shield',
      description: 'Long department option'
    }
  ], {
    label: 'label',
    value: 'value',
    icon: 'icon',
    description: 'description'
  });

  protected readonly categoryOptions = DesignSystem.toSelect([
    { label: 'Product', value: 'product', icon: 'box', description: 'Roadmap and delivery' },
    { label: 'Research', value: 'research', icon: 'search', description: 'Discovery workflows' },
    { label: 'Platform', value: 'platform', icon: 'server', description: 'Shared foundation' },
    { label: 'Growth', value: 'growth', icon: 'chart-line', description: 'Acquisition programs' },
    { label: 'International Launch Readiness Program', value: 'launch-readiness', icon: 'globe', description: 'Long selected chip sample' },
    { label: 'Quality', value: 'quality', icon: 'check-circle', description: 'Disabled sample', disabled: true }
  ], {
    label: 'label',
    value: 'value',
    icon: 'icon',
    description: 'description',
    disabled: 'disabled'
  });

  protected readonly treeNodes: TreeNode[] = [
    {
      key: 'forms',
      label: 'Forms',
      icon: 'pencil',
      children: [
        { key: 'input', label: 'Input', icon: 'align-left' },
        { key: 'select', label: 'Select', icon: 'list' },
        { key: 'tree-select', label: 'Tree Select With Long Node Label', icon: 'sitemap' }
      ]
    },
    {
      key: 'feedback',
      label: 'Feedback',
      icon: 'bell',
      children: [
        { key: 'message', label: 'Message', icon: 'info-circle' },
        { key: 'toast', label: 'Toast', icon: 'send' },
        { key: 'legacy-alert', label: 'Legacy Alert', icon: 'lock', disabled: true }
      ]
    },
    {
      key: 'data',
      label: 'Data Display',
      icon: 'table',
      children: [
        { key: 'table', label: 'Table', icon: 'table' },
        { key: 'virtual-scroller', label: 'Virtual Scroller', icon: 'database' }
      ]
    }
  ];

  private readonly allSections: DocsPageSection[] = [
    { id: 'single', label: 'Select' },
    { id: 'dropdown', label: 'Dropdown' },
    { id: 'multi', label: 'Multi Select' },
    { id: 'tree', label: 'Tree Select' }
  ];

  protected readonly pageTitle = computed(() => this.allSections.find(section => section.id === this.routeSection)?.label ?? 'Selects');

  protected readonly pageDescription = computed(() => {
    const descriptions: Record<string, string> = {
      single: 'Single select, disabled state, clearable state, grouped options, and virtual scrolling.',
      dropdown: 'Dropdown compatibility examples, including single and multiple selection.',
      multi: 'Multiple value selection with chips, filtering, limits, and disabled states.',
      tree: 'Hierarchical option data with single, multiple, clearable, and disabled tree selection.'
    };

    return descriptions[this.routeSection] ?? 'Single select, dropdown compatibility, multi select, disabled state, clearable state, and tree select.';
  });

  protected readonly multiTreeTitle = computed(() => this.routeSection === 'tree' ? 'Tree Select' : this.routeSection === 'multi' ? 'Multi Select' : 'Multi & Tree');

  protected readonly multiTreeDescription = computed(() => this.routeSection === 'tree'
    ? 'Hierarchical option data.'
    : this.routeSection === 'multi'
      ? 'Multiple value selection.'
      : 'Multiple values and hierarchical option data.');

  protected readonly sections = computed<DocsPageSection[]>(() => this.allSections.filter(section => this.isActive(section.id)));

  protected isActive(section: string): boolean {
    if (this.routeSection === 'all') {
      return true;
    }

    return this.routeSection === section;
  }

  protected showValidation(): void {
    this.demoForm().markAsTouched();
    this.selectEvent.set('validation requested');
  }

  protected recordSelect(scope: string, value: unknown): void {
    this.selectEvent.set(`${scope}: ${this.formatEventValue(value)}`);
  }

  protected recordMulti(scope: string, value: unknown[]): void {
    this.multiEvent.set(`${scope}: ${this.formatArray(value)}`);
  }

  protected recordTree(scope: string, value: TreeSelectValue): void {
    this.treeEvent.set(`${scope}: ${this.formatTreeValue(value)}`);
  }

  protected recordLazy(event: UiSelectLazyLoadEvent): void {
    this.lazyEvent.set(`query "${event.query || 'empty'}" across ${event.optionCount} options`);
  }

  private formatArray(value: readonly unknown[]): string {
    return value.length ? value.map(item => this.formatEventValue(item)).join(', ') : 'empty';
  }

  private formatEventValue(value: unknown): string {
    if (Array.isArray(value)) {
      return this.formatArray(value);
    }

    if (value == null || value === '') {
      return 'empty';
    }

    if (typeof value === 'object') {
      return this.formatTreeNode(value as TreeNode);
    }

    return String(value);
  }

  private formatTreeValue(value: TreeSelectValue): string {
    if (Array.isArray(value)) {
      return value.length ? value.map(node => this.formatTreeNode(node)).join(', ') : 'empty';
    }

    return value ? this.formatTreeNode(value) : 'empty';
  }

  private formatTreeNode(node: TreeNode): string {
    return node.label ?? node.key ?? 'node';
  }

  private normalizeSection(path: string | undefined): string {
    const leaf = path?.split('/').pop();

    if (leaf === 'select') {
      return 'single';
    }

    if (leaf === 'multi-select') {
      return 'multi';
    }

    if (leaf === 'tree-select') {
      return 'tree';
    }

    return leaf ?? 'all';
  }
}
