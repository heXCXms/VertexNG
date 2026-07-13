import { UIAutocompleteOption, UIAutocompleteValue } from '../interface/UIAutocompleteOption';
import { UIDataOptions } from '../interface/UIDataOptions';
import { IPageableData } from '../interface/PageableData';

export type DesignSystemRecord = object;
export type DesignSystemKey<T extends DesignSystemRecord> = Extract<keyof T, string>;
export type DesignSystemOptionValue = string | number | boolean | null;
export type DesignSystemOptionResolver<T extends DesignSystemRecord, TValue> = DesignSystemKey<T> | ((item: T, index: number) => TValue);

export interface DesignSystemOptionMap<T extends DesignSystemRecord> {
  id?: DesignSystemOptionResolver<T, string | number>;
  label: DesignSystemOptionResolver<T, string>;
  value?: DesignSystemOptionResolver<T, DesignSystemOptionValue>;
  description?: DesignSystemOptionResolver<T, string>;
  group?: DesignSystemOptionResolver<T, string>;
  icon?: DesignSystemOptionResolver<T, string>;
  disabled?: DesignSystemOptionResolver<T, boolean>;
}

export interface DesignSystemDataOptionMap<T extends DesignSystemRecord> {
  id: DesignSystemOptionResolver<T, string | number>;
  label: DesignSystemOptionResolver<T, string>;
}

export interface DesignSystemSelectOption<TData = unknown> {
  [key: string]: unknown;
  label: string;
  value: DesignSystemOptionValue | TData;
  disabled?: boolean;
  icon?: string;
  description?: string;
  data?: TData;
}

export interface DesignSystemChoiceOption<TData = unknown, TValue = unknown> {
  label: string;
  value: TValue;
  disabled?: boolean;
  description?: string;
  icon?: string;
  tooltip?: string;
  data?: TData;
}

export type DesignSystemTableColumnType = 'text' | 'number' | 'date' | 'currency' | 'boolean' | 'status' | 'avatar' | 'actions' | 'template';
export type DesignSystemTableColumnAlign = 'left' | 'center' | 'right';
export type DesignSystemTableFilterMatchMode = 'contains' | 'startsWith' | 'endsWith' | 'equals' | 'notEquals' | 'lt' | 'lte' | 'gt' | 'gte';
export type DesignSystemTableField<T extends DesignSystemRecord> = DesignSystemKey<T> | (string & {});

export interface DesignSystemTableColumn<T extends DesignSystemRecord = DesignSystemRecord> {
  field: DesignSystemTableField<T>;
  header: string;
  sortable?: boolean;
  filterable?: boolean;
  filterMatchMode?: DesignSystemTableFilterMatchMode;
  filterMatchModes?: DesignSystemTableFilterMatchMode[];
  visible?: boolean;
  toggleable?: boolean;
  type?: DesignSystemTableColumnType;
  width?: string;
  align?: DesignSystemTableColumnAlign;
  frozen?: boolean;
}

export interface DesignSystemTableColumnMap<T extends DesignSystemRecord> {
  field: DesignSystemTableField<T>;
  header?: string;
  sortable?: boolean;
  filterable?: boolean;
  filterMatchMode?: DesignSystemTableFilterMatchMode;
  filterMatchModes?: DesignSystemTableFilterMatchMode[];
  visible?: boolean;
  toggleable?: boolean;
  type?: DesignSystemTableColumnType;
  width?: string;
  align?: DesignSystemTableColumnAlign;
  frozen?: boolean;
}

export class DesignSystem {
  static toDataOptions<T extends DesignSystemRecord>(
    items: readonly T[],
    map: DesignSystemDataOptionMap<T>
  ): UIDataOptions<T>[] {
    return items.map((item, index) => ({
      id: this.resolveId(item, index, map.id),
      label: this.resolveString(item, index, map.label),
      data: item
    }));
  }

  static toPaginatedDataOptions<T extends DesignSystemRecord>(
    page: IPageableData<T>,
    map: DesignSystemDataOptionMap<T>
  ): IPageableData<UIDataOptions<T>> {
    return {
      ...page,
      items: this.toDataOptions(page.items, map)
    };
  }

  static toAutocomplete<T extends DesignSystemRecord>(
    items: readonly T[],
    map: DesignSystemOptionMap<T>
  ): UIAutocompleteOption<T>[] {
    return items.map((item, index) => {
      const id = this.resolveId(item, index, map.id);
      const label = this.resolveString(item, index, map.label);
      const value = this.resolveValue(item, index, map.value) ?? label;
      const option: UIAutocompleteOption<T> = {
        id,
        value: this.toAutocompleteValue(value, label),
        label,
        data: item
      };

      this.assignOptional(option, 'description', this.resolveOptionalString(item, index, map.description));
      this.assignOptional(option, 'group', this.resolveOptionalString(item, index, map.group));
      this.assignOptional(option, 'icon', this.resolveOptionalString(item, index, map.icon));

      const disabled = this.resolveOptionalBoolean(item, index, map.disabled);
      if (disabled) {
        option.disabled = true;
        option.disable = true;
      }

      return option;
    });
  }

  static toSelect<T extends DesignSystemRecord>(
    items: readonly T[],
    map: DesignSystemOptionMap<T>
  ): DesignSystemSelectOption<T>[] {
    return items.map((item, index) => {
      const label = this.resolveString(item, index, map.label);
      const option: DesignSystemSelectOption<T> = {
        label,
        value: this.resolveValue(item, index, map.value) ?? label,
        data: item
      };

      this.assignOptional(option, 'description', this.resolveOptionalString(item, index, map.description));
      this.assignOptional(option, 'icon', this.resolveOptionalString(item, index, map.icon));

      const disabled = this.resolveOptionalBoolean(item, index, map.disabled);
      if (disabled) {
        option.disabled = true;
      }

      return option;
    });
  }

  static toRadio<T extends DesignSystemRecord>(
    items: readonly T[],
    map: DesignSystemOptionMap<T>
  ): DesignSystemChoiceOption<T>[] {
    return this.toChoiceOptions(items, map);
  }

  static toCheckbox<T extends DesignSystemRecord>(
    items: readonly T[],
    map: DesignSystemOptionMap<T>
  ): DesignSystemChoiceOption<T>[] {
    return this.toChoiceOptions(items, map);
  }

  static toTable<T extends DesignSystemRecord>(
    columns: readonly DesignSystemTableColumnMap<T>[]
  ): DesignSystemTableColumn<T>[] {
    return columns.map(column => ({
      field: column.field,
      header: column.header?.trim() || this.titleFromField(column.field),
      sortable: column.sortable,
      filterable: column.filterable,
      filterMatchMode: column.filterMatchMode,
      filterMatchModes: column.filterMatchModes,
      visible: column.visible,
      toggleable: column.toggleable,
      type: column.type,
      width: column.width,
      align: column.align,
      frozen: column.frozen
    }));
  }

  private static toChoiceOptions<T extends DesignSystemRecord>(
    items: readonly T[],
    map: DesignSystemOptionMap<T>
  ): DesignSystemChoiceOption<T>[] {
    return items.map((item, index) => {
      const label = this.resolveString(item, index, map.label);
      const option: DesignSystemChoiceOption<T> = {
        label,
        value: this.resolveValue(item, index, map.value) ?? label,
        data: item
      };

      this.assignOptional(option, 'description', this.resolveOptionalString(item, index, map.description));
      this.assignOptional(option, 'icon', this.resolveOptionalString(item, index, map.icon));

      const disabled = this.resolveOptionalBoolean(item, index, map.disabled);
      if (disabled) {
        option.disabled = true;
      }

      return option;
    });
  }

  private static resolveId<T extends DesignSystemRecord>(
    item: T,
    index: number,
    resolver: DesignSystemOptionMap<T>['id']
  ): string | number {
    const value = resolver ? this.resolve(item, index, resolver) : this.readKnownKey(item, 'id');
    return typeof value === 'string' || typeof value === 'number' ? value : index;
  }

  private static resolveValue<T extends DesignSystemRecord>(
    item: T,
    index: number,
    resolver: DesignSystemOptionMap<T>['value']
  ): DesignSystemOptionValue | null {
    if (!resolver) {
      return null;
    }

    const value = this.resolve(item, index, resolver);
    return this.isOptionValue(value) ? value : null;
  }

  private static resolveString<T extends DesignSystemRecord>(
    item: T,
    index: number,
    resolver: DesignSystemOptionResolver<T, string>
  ): string {
    return String(this.resolve(item, index, resolver) ?? '');
  }

  private static resolveOptionalString<T extends DesignSystemRecord>(
    item: T,
    index: number,
    resolver: DesignSystemOptionMap<T>['description']
  ): string {
    if (!resolver) {
      return '';
    }

    return String(this.resolve(item, index, resolver) ?? '').trim();
  }

  private static resolveOptionalBoolean<T extends DesignSystemRecord>(
    item: T,
    index: number,
    resolver: DesignSystemOptionMap<T>['disabled']
  ): boolean {
    return resolver ? this.resolve(item, index, resolver) === true : false;
  }

  private static resolve<T extends DesignSystemRecord, TValue>(
    item: T,
    index: number,
    resolver: DesignSystemOptionResolver<T, TValue>
  ): unknown {
    return typeof resolver === 'function' ? resolver(item, index) : item[resolver];
  }

  private static readKnownKey(item: object, key: string): unknown {
    return (item as Record<string, unknown>)[key];
  }

  private static assignOptional(
    target: object,
    key: string,
    value: string
  ): void {
    if (value) {
      (target as Record<string, unknown>)[key] = value;
    }
  }

  private static toAutocompleteValue(value: DesignSystemOptionValue, fallback: string): UIAutocompleteValue {
    return typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean' ? value : fallback;
  }

  private static isOptionValue(value: unknown): value is DesignSystemOptionValue {
    const type = typeof value;
    return value == null || type === 'string' || type === 'number' || type === 'boolean';
  }

  private static titleFromField(field: string): string {
    return field
      .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
      .replace(/[_-]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/\b\w/g, letter => letter.toUpperCase());
  }
}
