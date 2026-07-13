export interface MenuItem {
  label?: string;
  icon?: string;
  description?: string;
  shortcut?: string;
  badge?: string;
  severity?: 'primary' | 'success' | 'info' | 'warn' | 'danger' | 'secondary' | 'contrast';
  separator?: boolean;
  disabled?: boolean;
  visible?: boolean;
  command?: () => void;
  items?: MenuItem[];
  [key: string]: unknown;
}
