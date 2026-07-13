import type { ApiDocRow } from './api-docs.component';
import { COMPONENT_API_DOCS, GeneratedComponentApi } from './component-api.generated';

export interface RouteApiDefinition {
  selector: string;
  title: string;
  rows: readonly ApiDocRow[];
}

const ROUTE_COMPONENTS: Readonly<Record<string, readonly string[]>> = {
  button: ['ui-button'],
  'split-button': ['ui-split-button'],
  input: ['ui-input'],
  'key-filter': ['ui-input'],
  mask: ['ui-input'],
  otp: ['ui-otp'],
  'phone-input': ['ui-phone-input'],
  number: ['ui-input-number'],
  password: ['ui-password'],
  select: ['ui-select'],
  dropdown: ['ui-dropdown'],
  'multi-select': ['ui-multi-select'],
  'tree-select': ['ui-tree-select'],
  autocomplete: ['ui-autocomplete'],
  checkbox: ['ui-checkbox', 'ui-checkbox-group'],
  radio: ['ui-radio', 'ui-radio-group'],
  toggle: ['ui-toggle'],
  slider: ['ui-slider'],
  datepicker: ['ui-datepicker'],
  'date-range': ['ui-date-range'],
  'color-picker': ['ui-color-picker'],
  'select-search': ['ui-select-search', 'ui-control-group'],
  'time-picker': ['ui-time-picker'],
  textarea: ['ui-textarea'],
  editor: ['ui-editor'],
  'file-upload': ['ui-file-upload'],
  filter: ['ui-filter'],
  icon: ['ui-icon'],
  image: ['ui-image'],
  gallery: ['ui-gallery'],
  avatar: ['ui-avatar'],
  chip: ['ui-chip'],
  table: ['ui-table'],
  message: ['ui-message'],
  toast: ['ui-toast'],
  'progress-bar': ['ui-progress-bar'],
  skeleton: ['ui-skeleton'],
  structure: ['ui-card', 'ui-divider', 'ui-stepper', 'ui-tabs', 'ui-tab-view', 'ui-splitter'],
  menu: ['ui-menu'],
  dialog: ['ui-dialog'],
  popover: ['ui-popover'],
  drawer: ['ui-drawer']
  ,tooltip: ['ui-tooltip']
  ,confirm: ['ui-confirm']
  ,breadcrumb: ['ui-breadcrumb']
  ,paginator: ['ui-paginator']
  ,accordion: ['ui-accordion']
  ,badge: ['ui-badge']
  ,'empty-state': ['ui-empty-state']
  ,list: ['ui-list']
  ,tree: ['ui-tree']
  ,spinner: ['ui-spinner']
  ,'loading-overlay': ['ui-loading-overlay']
  ,'inline-banner': ['ui-inline-banner']
  ,'segmented-control': ['ui-segmented-control']
  ,rating: ['ui-rating']
  ,signature: ['ui-signature']
  ,'date-time-range': ['ui-date-time-range']
  ,'transfer-list': ['ui-transfer-list']
};

const ROUTE_TITLES: Readonly<Record<string, string>> = {
  otp: 'OTP',
  'phone-input': 'Phone Input',
  'multi-select': 'Multi Select',
  'tree-select': 'Tree Select',
  'date-range': 'Date Range',
  'color-picker': 'Color Picker',
  'select-search': 'Select Search',
  'time-picker': 'Time Picker',
  'file-upload': 'File Upload',
  'progress-bar': 'Progress Bar',
  structure: 'Layout'
};

const generatedDocs = COMPONENT_API_DOCS as Readonly<Record<string, GeneratedComponentApi>>;

function routeTitle(key: string): string {
  return ROUTE_TITLES[key] ?? key.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

function routeDefinition(key: string, selectors: readonly string[]): RouteApiDefinition {
  const definitions = selectors.map(selector => generatedDocs[selector]).filter(Boolean);
  const multiple = definitions.length > 1;
  const rows = definitions.flatMap(definition => definition.rows.map(row => ({
    ...row,
    property: multiple ? `${definition.selector} ${row.property}` : row.property
  })));

  return {
    title: `${routeTitle(key)} API`,
    selector: definitions.map(definition => definition.selector).join(', '),
    rows
  };
}

export const ROUTE_API_DOCS: Readonly<Record<string, RouteApiDefinition>> = Object.fromEntries(
  Object.entries(ROUTE_COMPONENTS).map(([key, selectors]) => [key, routeDefinition(key, selectors)])
);

export function routeApiDocs(url: string): RouteApiDefinition | null {
  const routeKey = url.split('#')[0].split('?')[0].split('/').filter(Boolean).at(-1) ?? '';
  return ROUTE_API_DOCS[routeKey] ?? null;
}
