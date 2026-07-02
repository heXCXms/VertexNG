export interface UiTableState {
  disabled: boolean;
  loading: boolean;
  classes: string;
}

export interface UiTableColumn {
  headerKey: string;
  field: string;
}
