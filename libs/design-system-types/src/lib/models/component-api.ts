import {
  DesignSystemComponentColor,
  DesignSystemComponentSize,
  DesignSystemComponentVariant,
  DesignSystemRounded
} from '../enums/design-system-theme';

export interface DesignSystemComponentApi {
  size?: DesignSystemComponentSize;
  variant?: DesignSystemComponentVariant;
  color?: DesignSystemComponentColor;
  disabled?: boolean;
  loading?: boolean;
  icon?: string;
  rounded?: DesignSystemRounded;
}

export interface DesignSystemOption<TValue = string> {
  labelKey: string;
  value: TValue;
  disabled?: boolean;
  icon?: string;
}
