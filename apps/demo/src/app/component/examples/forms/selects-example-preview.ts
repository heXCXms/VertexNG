const selectTypeScript = `protected readonly options = DesignSystem.toSelect(records, {
  label: 'label',
  value: 'value',
  icon: 'icon',
  description: 'description'
});`;

export const UISelectsExampleTemplate = {
  country: { html: `<ui-select [control]="demoForm.country" [options]="countryOptions" [filter]="true" [lazy]="true" label="Country" />`, ts: selectTypeScript },
  city: { html: `<ui-select [control]="demoForm.city" [options]="cityOptions" [showClear]="true" [filter]="true" label="City (Clearable)" />`, ts: selectTypeScript },
  groupedCountry: { html: `<ui-select [control]="demoForm.groupedCountry" [options]="groupedCountryOptions" [filter]="true" optionGroupLabel="region" optionGroupChildren="countries" label="Grouped Countries" />`, ts: selectTypeScript },
  virtualOffice: { html: `<ui-select [control]="demoForm.virtualOffice" [options]="virtualOfficeOptions" [filter]="true" [virtualScroll]="true" [virtualScrollItemSize]="44" label="Virtual Office" />`, ts: selectTypeScript },
  emptyCity: { html: `<ui-select [control]="demoForm.emptyCity" [options]="emptyOptions" [filter]="true" emptyMessage="No cities match this filter" label="Empty State" />`, ts: selectTypeScript },
  disabledCity: { html: `<ui-select [control]="demoForm.disabledCity" [options]="cityOptions" label="Disabled Select" />`, ts: selectTypeScript },
  department: { html: `<ui-dropdown [control]="demoForm.department" [options]="departmentOptions" [filter]="true" [showClear]="true" label="Department" />`, ts: selectTypeScript },
  departments: { html: `<ui-dropdown [control]="demoForm.departments" [options]="departmentOptions" [multiple]="true" [filter]="true" label="Dropdown Multiple" />`, ts: selectTypeScript },
  dropdownChips: { html: `<ui-dropdown [control]="demoForm.dropdownChips" [options]="departmentOptions" [multiple]="true" [chipDisplay]="true" [showClear]="true" label="Department Chips" />`, ts: selectTypeScript },
  dropdownEmpty: { html: `<ui-dropdown [control]="demoForm.dropdownEmpty" [options]="emptyOptions" emptyMessage="No departments available" label="Empty Dropdown" />`, ts: selectTypeScript },
  dropdownDisabled: { html: `<ui-dropdown [control]="demoForm.dropdownDisabled" [options]="cityOptions" label="Disabled Dropdown" />`, ts: selectTypeScript },
  dropdownRequired: { html: `<ui-dropdown [control]="demoForm.dropdownRequired" [options]="departmentOptions" [required]="true" requiredMessage="Select a required department" label="Required Department" />`, ts: selectTypeScript },
  categories: { html: `<ui-multi-select [control]="demoForm.categories" [options]="categoryOptions" [filter]="true" [showClear]="true" display="chip" label="Categories" />`, ts: selectTypeScript },
  limitedCategories: { html: `<ui-multi-select [control]="demoForm.limitedCategories" [options]="categoryOptions" [selectionLimit]="2" [filter]="true" label="Limited Categories" />`, ts: selectTypeScript },
  disabledCategories: { html: `<ui-multi-select [control]="demoForm.disabledCategories" [options]="categoryOptions" label="Disabled Categories" />`, ts: selectTypeScript },
  treeNode: { html: `<ui-tree-select [control]="demoForm.treeNode" [options]="treeNodes" [filter]="true" [showClear]="true" label="Component Tree" />`, ts: selectTypeScript },
  treeNodes: { html: `<ui-tree-select [control]="demoForm.treeNodesSelected" [options]="treeNodes" selectionMode="multiple" display="chip" [filter]="true" label="Tree Multi Select" />`, ts: selectTypeScript },
  disabledTree: { html: `<ui-tree-select [control]="demoForm.disabledTreeNode" [options]="treeNodes" label="Disabled Tree" />`, ts: selectTypeScript }
} as const;
