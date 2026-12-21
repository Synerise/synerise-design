import type { SeparatorInset } from '@synerise/nucleon/Separator';

import type { DividerProps } from '../Divider.types';

export type Change = 'same' | 'renamed' | 'changed' | 'dropped';

/** One decision the adapter took about a prop it was given. */
export type Note = { prop: string; change: Change; message: string };

/** The legacy props that decide what the divider renders. */
export type LegacyLook = Pick<
  DividerProps,
  | 'type'
  | 'dashed'
  | 'hiddenLine'
  | 'labelAbove'
  | 'labelBelow'
  | 'withSideMargin'
  | 'color'
>;

export type MappedLook =
  /** A line with no label: Nucleon Separator. */
  | { kind: 'separator'; inset: SeparatorInset; notes: Note[] }
  /** A label, with or without a dotted rule: Nucleon GroupLabel. */
  | { kind: 'label'; hasRule: boolean; notes: Note[] }
  /** `hiddenLine` and no label: nothing, as in the legacy divider. */
  | { kind: 'none'; notes: Note[] };

/** A label with something to read: a blank string only drew empty space above the line. */
export const hasLabel = (node: DividerProps['labelAbove']) =>
  node !== undefined &&
  node !== null &&
  node !== false &&
  !(typeof node === 'string' && node.trim() === '');

export const mapDividerLook = ({
  type = 'horizontal',
  dashed,
  hiddenLine = false,
  labelAbove,
  labelBelow,
  withSideMargin,
  color,
}: LegacyLook): MappedLook => {
  const notes: Note[] = [];
  if (color !== undefined) {
    notes.push({
      prop: 'color',
      change: 'dropped',
      message: 'A Nucleon line takes its tone; recolouring it is gone.',
    });
  }

  if (hasLabel(labelAbove) || hasLabel(labelBelow)) {
    return { kind: 'label', hasRule: !hiddenLine, notes };
  }
  if (hiddenLine) {
    return { kind: 'none', notes };
  }

  if (dashed) {
    notes.push({
      prop: 'dashed',
      change: 'dropped',
      message:
        'Nucleon lines are solid; a labelled divider keeps a dotted rule.',
    });
  }
  if (type === 'vertical') {
    notes.push({
      prop: 'type="vertical"',
      change: 'changed',
      message:
        'The line stretches to its flex row and has no side margins; put it in a row with a gap.',
    });
  }
  return {
    kind: 'separator',
    inset: withSideMargin && type === 'horizontal' ? 'sm' : 'none',
    notes,
  };
};

/** The legacy API row by row, for the package docs and the compat page. */
export const MAPPING: {
  was: string;
  now: string;
  change: Change;
  note: string;
}[] = [
  {
    was: 'type="horizontal" | "vertical"',
    now: 'Separator orientation',
    change: 'renamed',
    note: 'A vertical line stretches to its flex row, with no side margins.',
  },
  {
    was: 'dashed (no label)',
    now: 'a solid Separator',
    change: 'dropped',
    note: 'Nucleon has one line style.',
  },
  {
    was: 'line colour',
    now: 'Separator tone="default"',
    change: 'changed',
    note: 'The lighter Nucleon border colour.',
  },
  {
    was: 'marginTop / marginBottom',
    now: 'style margins on the root',
    change: 'same',
    note: '',
  },
  {
    was: 'withSideMargin',
    now: 'inset="sm"',
    change: 'changed',
    note: '8 px at both ends instead of 12 px.',
  },
  {
    was: 'labelAbove / labelBelow',
    now: 'GroupLabel inset="section", rendered as <h6>',
    change: 'changed',
    note: "The label and Nucleon's dotted rule share one row.",
  },
  {
    was: 'hiddenLine with a label',
    now: 'GroupLabel hasRule={false}',
    change: 'changed',
    note: '',
  },
  {
    was: 'color, recolouring overrides',
    now: '—',
    change: 'dropped',
    note: 'A line takes its tone.',
  },
];
