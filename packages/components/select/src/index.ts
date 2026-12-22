export type {
  ContentAboveProps,
  ContentBelowProps,
} from '@synerise/ds-form-field';
export type { LegacyDropdownPlacement } from '@synerise/ds-popover';

export { Option, type OptionProps } from './Option';
export { default } from './Select';
export * as SelectStyles from './Select.styles';
export type {
  FilterOptionFn,
  Props,
  RawValueType,
  SelectHandler,
  SelectMode,
  SelectOption,
  SelectProps,
  SelectValue,
} from './Select.types';
export {
  findOption,
  getOptionsFromChildren,
} from './utils/getOptionsFromChildren';
