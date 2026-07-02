export type DesignSystemIconName =
  | 'alert'
  | 'calendar'
  | 'check'
  | 'chevron-down'
  | 'close'
  | 'search'
  | 'user';

export const DESIGN_SYSTEM_ICON_PATHS: Record<DesignSystemIconName, string> = {
  alert: 'assets/design-system/icons/alert.svg',
  calendar: 'assets/design-system/icons/calendar.svg',
  check: 'assets/design-system/icons/check.svg',
  'chevron-down': 'assets/design-system/icons/chevron-down.svg',
  close: 'assets/design-system/icons/close.svg',
  search: 'assets/design-system/icons/search.svg',
  user: 'assets/design-system/icons/user.svg'
};

export function getDesignSystemIconPath(name: DesignSystemIconName): string {
  return DESIGN_SYSTEM_ICON_PATHS[name];
}

export type DesignSystemIconPathMap = Record<string, string>;
