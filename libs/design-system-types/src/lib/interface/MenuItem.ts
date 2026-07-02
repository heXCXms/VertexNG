export interface MenuItem {
  label?: string;
  icon?: string;
  badge?: string;
  separator?: boolean;
  disabled?: boolean;
  command?: () => void;
  items?: MenuItem[];
  [key: string]: unknown;
}
