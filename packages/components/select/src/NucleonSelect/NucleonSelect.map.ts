import type { CSSProperties, ReactNode } from 'react';

import type { RawValueType, SelectOption, SelectProps } from '../Select.types';

export type Change = 'same' | 'renamed' | 'changed' | 'dropped';

/**
 * Drops the keys whose value is `undefined`: Base UI reads an explicit `undefined` as a value, so
 * an unset `id` or `tabIndex` would override its own.
 */
export const definedProps = <T extends object>(props: T): Partial<T> =>
  Object.fromEntries(
    Object.entries(props).filter(([, value]) => value !== undefined),
  ) as Partial<T>;

/** A styled component stringifies to its static class selector, `.<componentId>`. */
export const staticClasses = (...components: object[]) =>
  components.map((component) => String(component).slice(1)).join(' ');

/** One decision the adapter took about a prop it was given. */
export type Note = { prop: string; message: string };

/** Which Nucleon root a Select renders: a plain list is Nucleon's Select, the rest its Combobox. */
export const usesCombobox = ({
  mode,
  showSearch,
  allowClear,
  loading,
  onPopupScroll,
}: Pick<
  SelectProps,
  'mode' | 'showSearch' | 'allowClear' | 'loading' | 'onPopupScroll'
>): boolean =>
  mode !== undefined ||
  Boolean(showSearch) ||
  Boolean(allowClear) ||
  // Set at all, even false: the adapter decides once, at mount, so a flag that flips never remounts.
  loading !== undefined ||
  onPopupScroll !== undefined;

/** The props Nucleon has no counterpart for, each warned once. */
export const compatNotes = ({
  grey,
  showArrow,
  clearIcon,
  suffixIcon,
  size,
  maxTagCount,
  maxLength,
  listItemHeight,
}: Pick<
  SelectProps,
  | 'grey'
  | 'showArrow'
  | 'clearIcon'
  | 'suffixIcon'
  | 'size'
  | 'maxTagCount'
  | 'maxLength'
  | 'listItemHeight'
>): Note[] => {
  const notes: Note[] = [];
  if (grey) {
    notes.push({ prop: 'grey', message: 'Nucleon has no grey select.' });
  }
  if (showArrow === false) {
    notes.push({
      prop: 'showArrow',
      message: 'the chevron always shows.',
    });
  }
  if (clearIcon !== undefined) {
    notes.push({
      prop: 'clearIcon',
      message: "the clear button keeps Nucleon's ✕.",
    });
  }
  if (suffixIcon !== undefined) {
    notes.push({
      prop: 'suffixIcon',
      message: 'renders after the select; it no longer replaces the chevron.',
    });
  }
  if (size === 'large') {
    notes.push({
      prop: 'size',
      message: 'Nucleon selects stop at md (32 px); large renders md.',
    });
  }
  if (maxTagCount === 'responsive') {
    notes.push({
      prop: 'maxTagCount',
      message: '"responsive" shows every tag; they wrap.',
    });
  }
  if (maxLength !== undefined) {
    notes.push({
      prop: 'maxLength',
      message: "Nucleon's search takes no length limit.",
    });
  }
  if (listItemHeight !== undefined) {
    notes.push({
      prop: 'listItemHeight',
      message: 'the Nucleon list is not windowed; rows are 32 px.',
    });
  }
  return notes;
};

/** The popup's inline style: the caller's, a fixed width, a list height; zIndex goes to the layer host. */
export const contentStyle = ({
  dropdownStyle,
  dropdownMatchSelectWidth,
}: Pick<SelectProps, 'dropdownStyle' | 'dropdownMatchSelectWidth'>):
  | CSSProperties
  | undefined => {
  const { zIndex: _zIndex, ...style } = dropdownStyle ?? {};
  const width =
    typeof dropdownMatchSelectWidth === 'number'
      ? { width: dropdownMatchSelectWidth, minWidth: 0 }
      : {};
  const merged = { ...style, ...width };
  return Object.keys(merged).length > 0 ? merged : undefined;
};

/** A numeric `zIndex` in `dropdownStyle`, for ds-core's layer host. */
export const dropdownZIndex = (
  dropdownStyle?: CSSProperties,
): number | undefined => {
  const zIndex = dropdownStyle?.zIndex;
  return typeof zIndex === 'number' ? zIndex : undefined;
};

/** A row's content, as legacy: the option's children, else its label, else its value. */
export const rowContent = (option: SelectOption): ReactNode =>
  option.children ?? option.label ?? option.value;

/** A tag's label cut to `maxTagTextLength` characters, as legacy did. */
export const truncateLabel = (
  label: ReactNode,
  maxTagTextLength?: number,
): ReactNode =>
  typeof label === 'string' &&
  maxTagTextLength !== undefined &&
  label.length > maxTagTextLength
    ? `${label.slice(0, maxTagTextLength)}...`
    : label;

/** Plain text for a value's label (Base UI's accessible strings), else the value itself. */
export const labelText = (label: ReactNode, value: RawValueType): string =>
  typeof label === 'string' || typeof label === 'number'
    ? String(label)
    : String(value);

/** The per-option attributes legacy forwarded to its row. */
export const optionPassthrough = (
  option: SelectOption,
): Record<string, unknown> =>
  Object.fromEntries(
    Object.entries(option).filter(
      ([key]) => key.startsWith('data-') || key.startsWith('aria-'),
    ),
  );

/** The legacy API row by row; the decision page holds the reasons. */
export const MAPPING: {
  was: string;
  now: string;
  change: Change;
  note: string;
}[] = [
  {
    was: 'Select (single, no search, no clear, no loading)',
    now: 'Select (SelectTrigger, SelectContent, SelectItem)',
    change: 'changed',
    note: 'A plain list: typeahead, Nucleon keyboard.',
  },
  {
    was: 'mode, showSearch, allowClear, loading, onPopupScroll',
    now: 'Combobox (ComboboxTrigger, ComboboxContent, ComboboxList, ComboboxItem)',
    change: 'changed',
    note: 'Decided at mount, set at all (even false), so a flipping flag never swaps the root.',
  },
  {
    was: 'onFocus / onBlur / onClick / onKeyDown / onInputKeyDown',
    now: 'the ds-select-wrapper row (the popup bubbles to it through the portal)',
    change: 'same',
    note: 'Focus moving between the trigger and the popup is not a blur; onInputKeyDown fires for the search input.',
  },
  {
    was: 'value / defaultValue / onChange / onSelect / onDeselect',
    now: 'value, onValueChange',
    change: 'same',
    note: 'Held by the adapter; callbacks get the value and option(s) as before.',
  },
  {
    was: 'options / <Select.Option> / optionLabelProp / rowKey',
    now: 'one Item per option',
    change: 'same',
    note: 'The row shows children ?? label ?? value; the trigger optionLabelProp, else label.',
  },
  {
    was: 'mode="multiple" / "tags", tokenSeparators',
    now: 'Combobox isMultiple, Tag per value',
    change: 'changed',
    note: 'tags: a typed query adds a row that creates it; a separator in the query adds the parts.',
  },
  {
    was: 'maxTagCount / maxTagTextLength / maxTagPlaceholder',
    now: 'the first N tags and a +N tag',
    change: 'same',
    note: '"responsive" shows every tag (warned).',
  },
  {
    was: 'showSearch / searchValue / onSearch / filterOption / optionFilterProp',
    now: 'the search row in the list, query / onQueryChange',
    change: 'changed',
    note: 'The search moves from the trigger into the list. mode always searches, as before.',
  },
  {
    was: 'allowClear / onClear / clearTooltip',
    now: 'hasClearButton / clearLabel',
    change: 'changed',
    note: 'clearTooltip names the button, which shows it as its tooltip. clearIcon is dropped (warned).',
  },
  {
    was: 'loading / notFoundContent',
    now: 'ComboboxStatus with a Spinner / an empty row',
    change: 'changed',
    note: 'notFoundContent still defaults to "No data".',
  },
  {
    was: 'size',
    now: 'trigger size md',
    change: 'changed',
    note: 'large renders md (warned).',
  },
  {
    was: 'prefixel / suffixel / suffixIcon',
    now: 'leading / after the trigger',
    change: 'changed',
    note: 'suffixIcon no longer replaces the chevron (warned).',
  },
  {
    was: 'label / description / errorText / tooltip / raw / asFormElement',
    now: 'the ds-form-field frame (Nucleon under nucleon)',
    change: 'same',
    note: 'raw renders no frame; asFormElement keeps the 16 px bottom margin.',
  },
  {
    was: 'error / errorText',
    now: 'isInvalid',
    change: 'same',
    note: '',
  },
  {
    was: 'disabled / readOnly',
    now: 'isDisabled / isReadOnly',
    change: 'changed',
    note: 'Read-only shows the value and does not open (Nucleon).',
  },
  {
    was: 'open / defaultOpen / onDropdownVisibleChange',
    now: 'isOpen / onOpenChange',
    change: 'same',
    note: '',
  },
  {
    was: 'placement / getPopupContainer / dropdownStyle.zIndex',
    now: 'side + align / container / the layer host',
    change: 'same',
    note: "ds-core's toNucleonPosition and useLayerContainer.",
  },
  {
    was: 'dropdownClassName / popupClassName / dropdownStyle / dropdownMatchSelectWidth / listHeight',
    now: 'the content className and style / the list max-height',
    change: 'changed',
    note: 'The list is at least the trigger wide; a number fixes its width.',
  },
  {
    was: 'onPopupScroll',
    now: 'ComboboxList onScroll',
    change: 'same',
    note: '',
  },
  {
    was: 'listItemHeight (windowing)',
    now: '-',
    change: 'dropped',
    note: 'The list renders every row (warned).',
  },
  {
    was: 'grey / showArrow={false} / clearIcon / maxLength',
    now: '-',
    change: 'dropped',
    note: 'Warned once each.',
  },
  {
    was: 'dropdownRender',
    now: 'legacy fallback',
    change: 'same',
    note: 'The legacy select in LegacyDesignScope, the caller content in the outer design.',
  },
  {
    was: 'class hooks and test ids',
    now: 'kept on the Nucleon nodes',
    change: 'same',
    note: 'ds-select-container / -wrapper, div.ds-select trigger, -selection-item(-remove) / -placeholder, -dropdown, -item-option, select-option, select-clear.',
  },
];
