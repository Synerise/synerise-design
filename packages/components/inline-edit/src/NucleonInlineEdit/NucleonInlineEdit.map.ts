import type { ReactNode } from 'react';

import type { ListItemProps } from '@synerise/ds-list-item';
import { toCamelCase } from '@synerise/ds-utils';
import type { InlineEditSize } from '@synerise/nucleon/InlineEdit';
import type { InlineSelectItem } from '@synerise/nucleon/InlineSelect';

import type { InlineEditProps, InputProps } from '../InlineEdit.types';
import type { InlineSelectProps } from '../InlineSelect/InlineSelect.types';

export const OWNER = 'ds-inline-edit';

export type Change = 'same' | 'renamed' | 'changed' | 'dropped';

/** One decision the adapter took about a prop it was given. */
export type Note = { prop: string; change: Change; message: string };

const SIZES: Record<string, InlineEditSize> = {
  small: 'sm',
  normal: 'md',
  large: 'lg',
};

/** `small` / `normal` / `large` → `sm` / `md` / `lg`; anything else is Nucleon's default `md`. */
export const toNucleonSize = (size: string | undefined): InlineEditSize =>
  (size && SIZES[size]) || 'md';

/** The id legacy derived from `input.name`, which call sites and their tests read. */
export const toInputId = (name: string | undefined) =>
  name ? toCamelCase(name) : 'id';

/** Only the set keys: an explicit `undefined` would override Nucleon's own value. */
export const definedOnly = <T extends object>(values: T): Partial<T> =>
  Object.fromEntries(
    Object.entries(values).filter(([, value]) => value !== undefined),
  ) as Partial<T>;

export type MappedInlineEdit = {
  value: string;
  size: InlineEditSize;
  hasIcon: boolean;
  isInvalid: boolean;
  isDisabled: boolean;
  isReadOnly: boolean;
  /** Attributes of the input itself: id, name, placeholder, maxLength, autoComplete… */
  inputAttributes: Record<string, unknown>;
  notes: Note[];
};

export const mapInlineEdit = ({
  input,
  size,
  disabled,
  error,
  hideIcon,
  customIcon,
}: Pick<
  InlineEditProps,
  'input' | 'size' | 'disabled' | 'error' | 'hideIcon' | 'customIcon'
>): MappedInlineEdit => {
  const {
    value,
    onChange: _onChange,
    onBlur: _onBlur,
    onEnterPress: _onEnterPress,
    // Legacy let the component's own `disabled` replace it, so it never applied.
    disabled: _inputDisabled,
    readOnly,
    ...attributes
  } = input as InputProps & Record<string, unknown>;
  const notes: Note[] = [];
  if (customIcon) {
    notes.push({
      prop: 'customIcon',
      change: 'dropped',
      message: "Nucleon's pencil stands in for the custom icon.",
    });
  }
  return {
    value: value === undefined || value === null ? '' : String(value),
    size: toNucleonSize(size),
    hasIcon: !hideIcon,
    isInvalid: Boolean(error),
    isDisabled: Boolean(disabled),
    isReadOnly: Boolean(readOnly),
    inputAttributes: definedOnly({
      autoComplete: 'off',
      ...attributes,
      id: toInputId(input.name),
    }),
    notes,
  };
};

/** The list item props that show something a Nucleon option (a label) cannot. */
const RICH_ITEM_KEYS = [
  'prefixel',
  'suffixel',
  'description',
  'children',
  'subMenu',
  'renderHoverTooltip',
  'copyable',
] as const satisfies readonly (keyof ListItemProps)[];

const isLabel = (text: ReactNode): text is string | number =>
  typeof text === 'string' || typeof text === 'number';

/** Every item is a plain label, so Nucleon's options show all of it. */
export const isPlainDataSource = (dataSource: readonly ListItemProps[]) =>
  dataSource.every(
    (item) =>
      isLabel(item.text) &&
      RICH_ITEM_KEYS.every((key) => item[key] === undefined),
  );

export const toSelectItems = (
  dataSource: readonly ListItemProps[],
): InlineSelectItem<number>[] =>
  dataSource.map((item, index) => ({
    value: index,
    label: String(item.text),
    ...(item.disabled && { isDisabled: true }),
  }));

/** The item legacy shows as chosen: the first whose text is `text`. */
export const indexOfText = (
  dataSource: readonly ListItemProps[],
  text: string,
) => dataSource.findIndex((item) => String(item.text) === text);

/** Legacy's dropdown props Nucleon's list honours: only the container. */
const KEPT_DROPDOWN_PROPS = ['getPopupContainer'];

export const inlineSelectNotes = ({
  hideIcon,
  dropdownProps,
  dropdownOverlayStyle,
  inputStyle,
}: Pick<
  InlineSelectProps,
  'hideIcon' | 'dropdownProps' | 'dropdownOverlayStyle' | 'inputStyle'
>): Note[] => {
  const notes: Note[] = [];
  if (hideIcon) {
    notes.push({
      prop: 'hideIcon',
      change: 'dropped',
      message: "Nucleon's inline select always shows its chevron.",
    });
  }
  const droppedDropdownProps = Object.keys(dropdownProps ?? {}).filter(
    (key) =>
      !KEPT_DROPDOWN_PROPS.includes(key) &&
      dropdownProps?.[key as keyof typeof dropdownProps] !== undefined,
  );
  if (droppedDropdownProps.length > 0) {
    notes.push({
      prop: `dropdownProps.${droppedDropdownProps.join(', dropdownProps.')}`,
      change: 'dropped',
      message:
        'Nucleon places and sizes the list itself; only getPopupContainer is kept.',
    });
  }
  if (dropdownOverlayStyle && Object.keys(dropdownOverlayStyle).length > 0) {
    notes.push({
      prop: 'dropdownOverlayStyle',
      change: 'dropped',
      message: 'Nucleon sizes the list to its options.',
    });
  }
  if (inputStyle && Object.keys(inputStyle).length > 0) {
    notes.push({
      prop: 'inputStyle',
      change: 'dropped',
      message: "Nucleon's trigger keeps its own text style.",
    });
  }
  return notes;
};

export const MAPPING: {
  was: string;
  now: string;
  change: Change;
  note: string;
}[] = [
  {
    was: 'InlineEdit',
    now: 'InlineEdit',
    change: 'changed',
    note: 'A framed field with a hover fill and a focus line instead of the dashed underline.',
  },
  {
    was: "size 'small' / 'normal' / 'large'",
    now: "size 'sm' / 'md' / 'lg'",
    change: 'renamed',
    note: '13 / 14 / 20 px text in 28 / 32 / 40 px boxes (legacy 13 / 16 / 21 px).',
  },
  {
    was: 'input.value / input.onChange',
    now: 'value / the input change event',
    change: 'same',
    note: 'onChange gets the input change event, also when Escape puts back the text it had on focus.',
  },
  {
    was: 'input.onEnterPress',
    now: 'onKeyDown (Enter)',
    change: 'same',
    note: 'Called with the Enter key event; Nucleon then leaves the field, as legacy did.',
  },
  {
    was: 'input.onBlur',
    now: 'onBlur',
    change: 'same',
    note: '',
  },
  {
    was: 'input.name / id',
    now: 'name, id (toCamelCase(name), else "id")',
    change: 'same',
    note: 'The derived id stays on the input.',
  },
  {
    was: 'input.placeholder / maxLength / autoComplete',
    now: 'the input attributes',
    change: 'same',
    note: 'autoComplete stays "off" unless set.',
  },
  {
    was: 'input.readOnly',
    now: 'isReadOnly',
    change: 'renamed',
    note: 'Plain text: no pencil, no hover fill.',
  },
  {
    was: 'input.disabled',
    now: '(ignored)',
    change: 'same',
    note: "Legacy's own disabled always replaced it.",
  },
  {
    was: 'disabled',
    now: 'isDisabled',
    change: 'renamed',
    note: 'Greyed and inert; legacy hid the pencil.',
  },
  { was: 'error', now: 'isInvalid', change: 'renamed', note: '' },
  { was: 'hideIcon', now: 'hasIcon={false}', change: 'renamed', note: '' },
  {
    was: 'customIcon',
    now: "Nucleon's pencil",
    change: 'dropped',
    note: 'Warns once.',
  },
  {
    was: 'tooltipTitle',
    now: 'ds-tooltip on the field',
    change: 'changed',
    note: 'The tooltip shows over the whole field, not only the pencil.',
  },
  {
    was: 'autoFocus',
    now: 'autoFocus on the input',
    change: 'same',
    note: '',
  },
  {
    was: 'className / style / data-* / ref',
    now: 'the root div.ds-inline-edit',
    change: 'same',
    note: 'The root keeps the legacy flex box; the Nucleon field sits inside it.',
  },
  {
    was: 'data-testid inline-edit-autosize-input',
    now: 'on the input',
    change: 'same',
    note: '',
  },
  {
    was: 'data-testid inline-edit-icon',
    now: '(none)',
    change: 'dropped',
    note: "Nucleon's pencil is not a separate element to test.",
  },
  {
    was: 'InlineSelect',
    now: 'InlineSelect',
    change: 'changed',
    note: "Nucleon's trigger and list when every item is a plain text; otherwise legacy.",
  },
  {
    was: 'InlineSelect dataSource (text)',
    now: 'items { value: index, label }',
    change: 'changed',
    note: 'onValueChange still gets the dataSource item; its onClick still runs.',
  },
  {
    was: 'InlineSelect dataSource (prefixel, suffixel, description…)',
    now: 'legacy InlineSelect',
    change: 'same',
    note: 'Rendered legacy in a LegacyDesignScope; the item content keeps the outer design.',
  },
  {
    was: 'InlineSelect input.value / initialValue / placeholder',
    now: 'value, else placeholder',
    change: 'changed',
    note: 'A text that matches no item shows in the placeholder colour.',
  },
  {
    was: 'InlineSelect expanded',
    now: 'isDefaultOpen',
    change: 'renamed',
    note: '',
  },
  {
    was: 'InlineSelect size',
    now: "size 'sm' / 'md'",
    change: 'renamed',
    note: '',
  },
  {
    was: 'InlineSelect disabled / error',
    now: 'isDisabled / isInvalid',
    change: 'renamed',
    note: '',
  },
  {
    was: 'InlineSelect dropdownProps.getPopupContainer',
    now: 'container',
    change: 'same',
    note: '',
  },
  {
    was: 'InlineSelect hideIcon, other dropdownProps, dropdownOverlayStyle, inputStyle',
    now: '(dropped)',
    change: 'dropped',
    note: 'Warns once each.',
  },
  {
    was: 'InlineSelect data-testid inline-select-autosize-input',
    now: 'on the trigger button',
    change: 'changed',
    note: '',
  },
];
