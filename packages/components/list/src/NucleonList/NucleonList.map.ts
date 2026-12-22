import type { Key, KeyboardEvent } from 'react';

import type { ListPropsType } from '../List.types';

export type Change = 'same' | 'renamed' | 'changed' | 'dropped';

/** The legacy API row by row, for the package docs and the compat page. */
export const MAPPING: {
  was: string;
  now: string;
  change: Change;
  note: string;
}[] = [
  {
    was: 'ListRoot (div, position relative)',
    now: 'a column on Nucleon’s sans font, 14 px',
    change: 'changed',
    note: 'Nucleon List’s plain root; the rows sit flush.',
  },
  {
    was: 'bordered (1 px strong border, 3 px radius)',
    now: 'Surface kind="panel" padding="sm"',
    change: 'changed',
    note: 'The rows in a Nucleon panel, inset 8 px as List’s panel rows.',
  },
  {
    was: 'header (uppercase 13 px subtle text)',
    now: 'GroupLabel inset="menu"',
    change: 'changed',
    note: 'The caller’s node as a group label with its dotted rule; above the first group only.',
  },
  {
    was: 'dataSource / renderItem / rowKey / children / loadMore',
    now: 'the same, in a <ul class="ds-list-items">',
    change: 'same',
    note: 'renderItem still returns any node; children when there is no renderItem or no item.',
  },
  {
    was: 'loading (ds-loader in a 16 px band)',
    now: 'ds-loader (Nucleon Spinner) in a 16 px band',
    change: 'same',
    note: 'In place of the items, as before.',
  },
  {
    was: 'nested dataSource',
    now: 'one section per group, List.Divider between them',
    change: 'same',
    note: 'The divider is ds-divider (Nucleon Separator); the header shows once.',
  },
  {
    was: 'dashed (List and List.Divider)',
    now: 'a solid line',
    change: 'dropped',
    note: 'Nucleon lines are solid; a dashed set by the caller warns once.',
  },
  {
    was: 'radio / options',
    now: 'ds-radio Radio.Group around the list',
    change: 'same',
    note: 'ds-radio renders Nucleon’s radio group.',
  },
  {
    was: 'split / itemLayout / size (deprecated)',
    now: 'no effect',
    change: 'same',
    note: 'No-ops in both designs.',
  },
  {
    was: 'no empty state',
    now: 'no empty state',
    change: 'same',
    note: 'Not Nucleon List’s “No results”: the caller’s children stay the empty content.',
  },
  {
    was: 'List.Item (li: icon, children, actions)',
    now: 'Item rendered as the li: ItemLeading, ItemLabel, ItemTrailing',
    change: 'changed',
    note: 'One 32 px row; the label truncates; actions at the end.',
  },
  {
    was: 'List.Item size small / medium',
    now: 'one row height',
    change: 'changed',
    note: 'Nucleon Item has one height (32 px, growing with its content).',
  },
  {
    was: 'List.Item danger',
    now: 'ItemLabel tone="destructive"',
    change: 'changed',
    note: 'Only the label turns red, as DropdownMenu’s destructive item; the icon stays muted.',
  },
  {
    was: 'List.Item onSelect / disabled',
    now: 'Item: a tab stop with onSelect, isStatic without, isDisabled',
    change: 'changed',
    note:
      'Rows without onSelect are static (no hover, no tab stop). Space and Enter on the row call ' +
      'onSelect; a disabled row has no tab stop, is aria-disabled and never calls it.',
  },
  {
    was: 'List.ItemWrapper (8 / 12 px)',
    now: 'a div with Item’s 4 / 8 px inset',
    change: 'changed',
    note: 'Free content lines up with the rows’ text.',
  },
  {
    was: 'List.Divider (20 px inset)',
    now: 'ds-divider inset 8 px',
    change: 'changed',
    note: 'Nucleon Separator, as wide as the rows’ fill.',
  },
];

export const resolveRowKey = <T>(
  item: T,
  index: number,
  rowKey: ListPropsType<T>['rowKey'],
): Key => {
  if (typeof rowKey === 'function') {
    return rowKey(item);
  }
  if (rowKey && item && typeof item === 'object') {
    const value = (item as Record<string, unknown>)[rowKey as string];
    if (typeof value === 'string' || typeof value === 'number') {
      return value;
    }
  }
  return index;
};

/** Space (as before) or Enter on the row itself, not on a field inside it. */
export const isRowSelectKey = (event: KeyboardEvent) =>
  event.target === event.currentTarget &&
  (event.key === ' ' || event.key === 'Enter');
