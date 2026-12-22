import type { CSSProperties, KeyboardEventHandler, ReactNode } from 'react';

import type { SearchInputAttributes } from '../Elements/SearchInput/SearchInput.types';

/** Where a legacy prop of ds-search lands on the Nucleon adapter. */
export type MappingRow = {
  was: string;
  now: string;
  change: 'same' | 'renamed' | 'behaviour' | 'dropped' | 'legacy';
  note?: string;
};

export const MAPPING: MappingRow[] = [
  {
    was: 'SearchInput',
    now: 'Search (@synerise/nucleon/Search)',
    change: 'renamed',
    note: 'collapsed variant, or field with alwaysExpanded',
  },
  {
    was: 'value / onChange',
    now: 'value / onValueChange',
    change: 'same',
    note: 'typing to an empty box still calls onChange("")',
  },
  {
    was: 'onClear',
    now: 'the clear button, and Escape with a query',
    change: 'behaviour',
    note: 'both call onClear, not onChange("")',
  },
  {
    was: 'clearTooltip',
    now: 'the clear button name, and its tooltip',
    change: 'same',
    note: 'clearLabel, or aria-labelledby for a node; the tooltip anchors over the button',
  },
  { was: 'placeholder', now: 'placeholder', change: 'same' },
  {
    was: 'alwaysExpanded',
    now: 'variant="field"',
    change: 'renamed',
  },
  {
    was: 'closeOnClickOutside',
    now: 'an empty box folds on blur',
    change: 'behaviour',
    note: 'unset: a blur leaves it open; Escape folds it either way',
  },
  {
    was: 'disabled / disableInput',
    now: 'isDisabled',
    change: 'behaviour',
    note: 'disableInput disables the button too and warns',
  },
  {
    was: 'alwaysHighlight',
    now: '—',
    change: 'dropped',
    note: 'Nucleon draws its own focus edge; warns',
  },
  {
    was: 'onToggle / onButtonClick / onClick / onKeyDown',
    now: 'onExpandedChange, the button, the box',
    change: 'same',
  },
  {
    was: 'focusTrigger / toggleTrigger / moveCursorToEnd',
    now: 'focus, expand or move the caret in the box',
    change: 'same',
  },
  {
    was: 'inputProps',
    now: 'autoFocus, onPressEnter, onKeyDown, className, size style, labels',
    change: 'behaviour',
    note: 'other input attributes have no Nucleon prop; warns',
  },
  {
    was: 'searchTooltipProps',
    now: 'a ds-tooltip around the search',
    change: 'same',
  },
  {
    was: 'width (call-site box)',
    now: '--nc-search-width: 100%, the button at the end',
    change: 'same',
  },
  {
    was: 'filterLabel / textLookupKey / filterLookupKey',
    now: 'legacy SearchInput in a legacy scope',
    change: 'legacy',
    note: 'Nucleon Search has no slot for the filter label',
  },
  {
    was: 'Search (recent, parameters, suggestions)',
    now: 'legacy Search in a legacy scope',
    change: 'legacy',
    note: 'no Nucleon counterpart for the dropdown',
  },
  {
    was: 'SearchHeader',
    now: 'GroupLabel inset="menu", the info icon as trailing',
    change: 'renamed',
  },
  {
    was: 'SearchButton',
    now: 'a ghost single-icon ds-button',
    change: 'behaviour',
    note: 'inputFocused colour dropped',
  },
  {
    was: 'SearchItems / renderSearchList',
    now: 'unchanged',
    change: 'same',
    note: 'no chrome of its own; the rows are the caller’s',
  },
];

/** The clear button's name: a string or number as `clearLabel`, a node through `aria-labelledby`. */
export const toClearName = (
  clearTooltip: ReactNode,
): { label?: string; node?: ReactNode } => {
  if (typeof clearTooltip === 'string' || typeof clearTooltip === 'number') {
    const label = String(clearTooltip).trim();
    return label ? { label } : {};
  }
  if (
    clearTooltip === null ||
    clearTooltip === undefined ||
    typeof clearTooltip === 'boolean'
  ) {
    return {};
  }
  return { node: clearTooltip };
};

const SIZE_KEYS = ['width', 'minWidth', 'maxWidth'] as const;
const LABEL_KEYS = ['id', 'aria-labelledby', 'aria-describedby'] as const;

export type SplitInputProps = {
  autoFocus: boolean;
  onPressEnter?: KeyboardEventHandler<HTMLInputElement>;
  onKeyDown?: KeyboardEventHandler<HTMLInputElement>;
  classNames: string[];
  sizeStyle: CSSProperties;
  labels: Partial<Record<(typeof LABEL_KEYS)[number], string>>;
  dropped: string[];
};

/**
 * Sorts `inputProps` into what the adapter can still honour. Nucleon gives its input no props of
 * the caller's, so anything else is reported as dropped.
 */
export const splitInputProps = (
  inputProps: SearchInputAttributes = {},
): SplitInputProps => {
  const {
    autoFocus,
    onPressEnter,
    onKeyDown,
    className,
    style,
    id,
    'aria-labelledby': labelledBy,
    'aria-describedby': describedBy,
    ...rest
  } = inputProps;
  const sizeStyle: CSSProperties = {};
  const dropped = Object.entries(rest)
    .filter(([, value]) => value !== undefined)
    .map(([key]) => key);
  for (const [key, value] of Object.entries(style ?? {})) {
    if ((SIZE_KEYS as readonly string[]).includes(key)) {
      Object.assign(sizeStyle, { [key]: value });
    } else if (value !== undefined) {
      dropped.push(`style.${key}`);
    }
  }
  const labels = Object.fromEntries(
    Object.entries({
      id,
      'aria-labelledby': labelledBy,
      'aria-describedby': describedBy,
    }).filter(([, value]) => value !== undefined),
  );
  return {
    autoFocus: autoFocus ?? true,
    onPressEnter,
    onKeyDown,
    classNames: className ? className.split(/\s+/).filter(Boolean) : [],
    sizeStyle,
    labels,
    dropped,
  };
};

const toLength = (value: CSSProperties['width']) =>
  typeof value === 'number' ? `${value}px` : value;

/**
 * The Nucleon root's style. It fills the call site's box (`--nc-search-width: 100%`); a field
 * takes the size keys of `inputProps.style` as they are, a collapsed search only a width (its open
 * width), since a min or max width would stop it folding to the button.
 */
export const rootStyle = (
  isField: boolean,
  sizeStyle: CSSProperties,
): { style: CSSProperties; dropped: string[] } => {
  if (isField) {
    return {
      style: {
        '--nc-search-width': '100%',
        width: '100%',
        ...sizeStyle,
      } as CSSProperties,
      dropped: [],
    };
  }
  const { width, ...rest } = sizeStyle;
  return {
    style: {
      '--nc-search-width': toLength(width) ?? '100%',
    } as CSSProperties,
    dropped: Object.keys(rest).map((key) => `style.${key}`),
  };
};
