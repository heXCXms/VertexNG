import { IPageableData } from '../interface/PageableData';
import { UIDataOptions } from '../interface/UIDataOptions';
import { DesignSystem, DesignSystemRecord } from './DesignSystem';

export class UIDataMapper {
  static mapToUIData<T extends DesignSystemRecord>(
    data: readonly T[],
    id: Extract<keyof T, string>,
    label: Extract<keyof T, string>
  ): UIDataOptions<T>[] {
    return DesignSystem.toDataOptions(data, { id, label });
  }

  static mapToPaginatedUIData<T extends DesignSystemRecord>(
    data: IPageableData<T>,
    id: Extract<keyof T, string>,
    label: Extract<keyof T, string>
  ): IPageableData<UIDataOptions<T>> {
    return DesignSystem.toPaginatedDataOptions(data, { id, label });
  }
}
