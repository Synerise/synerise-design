import type { AutoResizeProp } from '@synerise/ds-input';

import type { AutocompleteOption } from '../Autocomplete.types';

export type Change = 'same' | 'renamed' | 'changed' | 'dropped';

/** The bounds an `autoResize` object gives the box; `true` sets none, as before. */
export const toAutoResizeBounds = (autoResize?: AutoResizeProp) => {
  if (!autoResize || autoResize === true) {
    return undefined;
  }
  return {
    minWidth: autoResize.minWidth,
    maxWidth: autoResize.stretchToFit ? '100%' : autoResize.maxWidth,
  };
};

/** The `data-*` attributes a call site sets, for the root. */
export const dataAttributes = (props: object): Record<string, unknown> =>
  Object.fromEntries(
    Object.entries(props).filter(([key]) => key.startsWith('data-')),
  );

/**
 * The options `filterOption` keeps for the typed text: unset or `false` keeps them all, `true`
 * matches the value and a string label, a function decides itself.
 */
export const filterOptions = (
  options: AutocompleteOption[],
  query: string,
  filterOption?:
    | boolean
    | ((inputValue: string, option: AutocompleteOption) => boolean),
): AutocompleteOption[] => {
  if (!filterOption || !query) {
    return options;
  }
  const match =
    typeof filterOption === 'function'
      ? filterOption
      : (input: string, option: AutocompleteOption) => {
          const label = typeof option.label === 'string' ? option.label : '';
          return `${option.value} ${label}`
            .toLowerCase()
            .includes(input.toLowerCase());
        };
  return options.filter((option) => match(query, option));
};

/** Every decision of the adapter, as the decision page records it. */
export const MAPPING: {
  was: string;
  now: string;
  change: Change;
  note: string;
}[] = [
  {
    was: 'Autocomplete',
    now: 'ds-form-field + Nucleon Field, legacy suggestion list',
    change: 'changed',
    note: 'Free text with suggestions: Nucleon Combobox picks from a list and cannot hold typed text.',
  },
  {
    was: 'the input box',
    now: 'Field + FieldControl',
    change: 'changed',
    note: 'role combobox, aria-expanded, the test id and the id stay on the input.',
  },
  {
    was: 'label, description, errorText, tooltip, tooltipConfig',
    now: 'ds-form-field',
    change: 'same',
    note: 'The frame follows ds-form-field’s own adapter.',
  },
  {
    was: 'error / errorText',
    now: 'Field isInvalid',
    change: 'renamed',
    note: 'The destructive border; the message stays under the field.',
  },
  {
    was: 'disabled',
    now: 'Field isDisabled',
    change: 'renamed',
    note: 'Greyed; the list never opens.',
  },
  {
    was: 'readOnly',
    now: 'Field isReadOnly',
    change: 'changed',
    note: 'The subtle read-only fill, focusable and not editable (legacy disabled the input); no list.',
  },
  {
    was: 'icon1 / icon2 (+ tooltips)',
    now: 'FieldAddon trailing',
    change: 'changed',
    note: 'The caller’s icons at the end of the box, with their tooltips; a click focuses the input.',
  },
  {
    was: 'allowClear',
    now: 'FieldAddon trailing: ghost icon-sm Button',
    change: 'changed',
    note: 'The ✕ keeps aria-label "clear" and the autocomplete-clear test id.',
  },
  {
    was: 'autoResize',
    now: 'Field sized to the text',
    change: 'same',
    note: 'The box grows with the text between the bounds; stretchToFit caps it at its slot.',
  },
  {
    was: 'options, Autocomplete.Option, filterOption, notFoundContent',
    now: 'legacy suggestion list in LegacyDesignScope',
    change: 'same',
    note: 'Nucleon has no free-text suggestion list; option labels keep the outer design.',
  },
  {
    was: 'open, defaultOpen, onDropdownVisibleChange, placement, getPopupContainer',
    now: 'legacy suggestion list',
    change: 'same',
    note: 'The list keeps the legacy dropdown’s positioning and dismissal.',
  },
  {
    was: 'value, defaultValue, onChange, onSearch, onSelect, onFocus, onBlur, defaultActiveFirstOption',
    now: 'FieldControl',
    change: 'same',
    note: 'The same events in the same order; Enter picks the first enabled option.',
  },
  {
    was: 'className, style, data-*',
    now: 'root div.ds-autocomplete',
    change: 'changed',
    note: 'The root keeps its 200 px width (100 % with autoResize) and takes data-* and the ref.',
  },
];
