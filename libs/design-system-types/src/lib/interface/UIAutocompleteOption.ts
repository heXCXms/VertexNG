export type UIAutocompleteValue = string | number | boolean;

export interface UIAutocompleteOption<TData = unknown> {
  id: string | number;
  value: UIAutocompleteValue;
  data?: TData;
  disable?: boolean;
}

export type UIAutocompleteSelection<TData = unknown> =
  | UIAutocompleteOption<TData>
  | UIAutocompleteOption<TData>[]
  | null;
