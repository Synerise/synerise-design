import type { ReactNode } from 'react';

export type Change = 'same' | 'renamed' | 'changed' | 'dropped';

/** The legacy API row by row, for the package docs and the compat page. */
export const MAPPING: {
  was: string;
  now: string;
  change: Change;
  note: string;
}[] = [
  {
    was: 'SearchBarWrapper (52 px, bottom border)',
    now: 'Field (size md)',
    change: 'changed',
    note: 'The same parts as Nucleon’s Search: a 32 px bordered box that fills its container.',
  },
  {
    was: 'value / onSearchChange',
    now: 'FieldControl value / onChange',
    change: 'same',
    note: 'Controlled, as before; every change calls onSearchChange with the text.',
  },
  {
    was: 'placeholder (string)',
    now: 'FieldControl placeholder, aria-label',
    change: 'same',
    note: 'The input’s own placeholder, which also names it.',
  },
  {
    was: 'placeholder (node)',
    now: 'a placeholder over the input',
    change: 'same',
    note: 'Shown over the empty input in the placeholder colour; it names the input.',
  },
  {
    was: 'iconLeft',
    now: 'FieldAddon leading',
    change: 'same',
    note: 'A ds-icon becomes a Nucleon Icon (its colour and size are dropped with a warning).',
  },
  {
    was: 'valuePrefix',
    now: 'FieldAddon leading, after the icon',
    change: 'same',
    note: 'Text in the addon, in the addon’s colour.',
  },
  {
    was: 'onClearInput',
    now: 'FieldAddon trailing: a ghost icon button',
    change: 'same',
    note: 'Shown when value or valuePrefix is set, as before; the input keeps the focus.',
  },
  {
    was: 'clearTooltip / clearTooltipProps',
    now: 'ds-tooltip around the clear button',
    change: 'same',
    note: 'The tooltip words also name the button (a node through a hidden span).',
  },
  {
    was: 'handleInputRef',
    now: 'FieldControl ref',
    change: 'same',
    note: 'Called with a ref to the input, again only when the callback changes.',
  },
  {
    was: 'autofocus / autofocusDelay',
    now: 'focus on mount',
    change: 'same',
    note: 'Focuses the input without scrolling, after the delay when one is set.',
  },
  {
    was: 'disabled',
    now: 'Field isDisabled',
    change: 'renamed',
    note: 'The box at Nucleon’s disabled opacity, without the pointer; the input is disabled.',
  },
  {
    was: 'borderRadius',
    now: '—',
    change: 'dropped',
    note: 'The Nucleon box is always rounded.',
  },
  {
    was: 'className (is-focused), style, data-testid, ref, HTML attributes',
    now: 'the Field root',
    change: 'same',
    note: 'The root keeps ds-search-bar, the SearchBarWrapper class, input-wrapper and clear-btn.',
  },
  {
    was: 'Escape / Enter',
    now: 'nothing',
    change: 'same',
    note: 'The search bar handles neither key, as before: the caller owns them.',
  },
];

/** Whether the clear button shows: with onClearInput, once there is a value or a prefix. */
export const hasClearButton = ({
  onClearInput,
  value,
  valuePrefix,
}: {
  onClearInput?: () => void;
  value: string;
  valuePrefix?: ReactNode;
}) => Boolean(onClearInput) && (Boolean(value) || Boolean(valuePrefix));
