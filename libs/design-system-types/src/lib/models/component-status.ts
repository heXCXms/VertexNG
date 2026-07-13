export type DesignSystemComponentMaturity = 'experimental' | 'beta' | 'stable' | 'deprecated';

export interface DesignSystemComponentStatus {
  selector: `ui-${string}`;
  maturity: DesignSystemComponentMaturity;
  since: string;
  replacement?: `ui-${string}`;
  accessibilityReviewed: boolean;
  mobileReviewed: boolean;
  behaviorTested: boolean;
  visualRegressionTested: boolean;
  alexCompatible: boolean;
  notes?: string;
}

const stable = [
  'ui-autocomplete','ui-avatar','ui-button','ui-card','ui-checkbox','ui-checkbox-group','ui-chip','ui-color-picker','ui-control-group','ui-datepicker','ui-date-range','ui-dialog','ui-divider','ui-drawer','ui-dropdown','ui-editor','ui-file-upload','ui-filter','ui-gallery','ui-icon','ui-image','ui-input','ui-input-number','ui-menu','ui-message','ui-multi-select','ui-otp','ui-password','ui-phone-input','ui-popover','ui-progress-bar','ui-radio','ui-radio-group','ui-select','ui-select-search','ui-skeleton','ui-slider','ui-split-button','ui-splitter','ui-stepper','ui-tab-panel','ui-tab-view','ui-table','ui-tabs','ui-textarea','ui-time-picker','ui-toast','ui-toggle','ui-tree-select','ui-virtual-scroller'
] as const;

const preview = [
  'ui-accordion','ui-badge','ui-breadcrumb','ui-confirm','ui-date-time-range','ui-empty-state','ui-inline-banner','ui-list','ui-loading-overlay','ui-paginator','ui-rating','ui-segmented-control','ui-signature','ui-spinner','ui-tooltip','ui-transfer-list','ui-tree'
] as const;

const behaviorTested = new Set<string>([
  'ui-color-picker','ui-date-range','ui-filter','ui-icon','ui-input-number','ui-otp','ui-phone-input','ui-select-search','ui-slider',
  'ui-inline-banner','ui-rating','ui-segmented-control','ui-transfer-list'
]);

const visualRegressionTested = new Set<string>([
  'ui-button','ui-date-range','ui-dialog','ui-file-upload','ui-filter','ui-input','ui-select','ui-table',
  'ui-paginator','ui-segmented-control'
]);

function reviewFlags(selector: string) {
  return {
    accessibilityReviewed: true,
    mobileReviewed: true,
    behaviorTested: behaviorTested.has(selector),
    visualRegressionTested: visualRegressionTested.has(selector)
  };
}

export const DESIGN_SYSTEM_COMPONENT_STATUS: readonly DesignSystemComponentStatus[] = [
  ...stable.map(selector => ({
    selector,
    maturity: 'stable' as const,
    since: '0.1.0',
    ...reviewFlags(selector),
    alexCompatible: true
  })),
  ...preview.map(selector => ({
    selector,
    maturity: 'beta' as const,
    since: '0.2.0',
    ...reviewFlags(selector),
    alexCompatible: ['ui-date-time-range','ui-rating','ui-segmented-control','ui-signature','ui-transfer-list'].includes(selector)
  }))
];
