export type UiComponentIdPrefix = 'ui-autocomplete' | 'ui-button' | 'ui-checkbox' | 'ui-checkbox-group' | 'ui-datepicker' | 'ui-dialog' | 'ui-divider' | 'ui-drawer' | 'ui-dropdown' | 'ui-editor' | 'ui-file-upload' | 'ui-gallery' | 'ui-image' | 'ui-input' | 'ui-menu' | 'ui-multi-select' | 'ui-number' | 'ui-otp' | 'ui-password' | 'ui-phone' | 'ui-popover' | 'ui-progress-bar' | 'ui-radio' | 'ui-radio-group' | 'ui-select' | 'ui-skeleton' | 'ui-slider' | 'ui-split-button' | 'ui-splitter' | 'ui-tab-view' | 'ui-table' | 'ui-tabs' | 'ui-textarea' | 'ui-time-picker' | 'ui-toast' | 'ui-toggle' | 'ui-tree-select' | 'ui-virtual-scroller';

let fallbackUiIdCounter = 0;

export function createUiId(type: UiComponentIdPrefix): string {
  const uniqueId = globalThis.crypto?.randomUUID?.() ?? `fallback-${++fallbackUiIdCounter}`;
  return `${type}-${uniqueId}`;
}
