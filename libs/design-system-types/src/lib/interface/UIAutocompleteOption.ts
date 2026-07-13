export type UIAutocompleteValue = string | number | boolean;

export interface UIAutocompleteOption<TData = unknown> {
  id: string | number;
  value: UIAutocompleteValue;
  label?: string;
  description?: string;
  group?: string;
  groupName?: string;
  groupItems?: UIAutocompleteOption<TData>[];
  icon?: string;
  suffixIcon?: string;
  tooltip?: string;
  hidden?: boolean;
  userDefined?: boolean;
  data?: TData;
  disable?: boolean;
  disabled?: boolean;
}

export type UIAutocompleteSelection<TData = unknown> =
  | UIAutocompleteOption<TData>
  | UIAutocompleteOption<TData>[]
  | null;
