import { Children, Fragment, isValidElement, type ReactNode } from 'react';

import type { RadioGroupProps, RadioValueType } from '../Radio.types';

export type Change = 'same' | 'renamed' | 'changed' | 'dropped';

/** One decision the adapter took about a prop it was given. */
export type Note = { prop: string; change: Change; message: string };

/** Nucleon radios take string values; the DS ones also take numbers and booleans. */
export const toRadioKey = (value?: RadioValueType): string =>
  value === undefined ? '' : String(value);

/**
 * Whether the children hold a segmented button, looking through fragments. A button wrapped in
 * another component is not seen.
 */
export const hasButtonChild = (
  children: ReactNode,
  buttonTypes: readonly unknown[],
): boolean =>
  Children.toArray(children).some((child) => {
    if (!isValidElement<{ children?: ReactNode }>(child)) {
      return false;
    }
    if (child.type === Fragment) {
      return hasButtonChild(child.props.children, buttonTypes);
    }
    return buttonTypes.includes(child.type);
  });

export type GroupLayout = {
  /** The options in one full-width row, equal widths, instead of a column. */
  isRow: boolean;
  notes: Note[];
};

export const mapGroupLayout = ({
  fullWidth,
  big,
}: Pick<RadioGroupProps, 'fullWidth' | 'big'>): GroupLayout => {
  const notes: Note[] = [];
  if (big) {
    notes.push({
      prop: 'big',
      change: 'dropped',
      message:
        'Nucleon radios have one height; `big` only applies to Radio.Button groups.',
    });
  }
  return { isRow: Boolean(fullWidth), notes };
};

/** The legacy API row by row, for the package docs and the compat page. */
export const MAPPING: {
  was: string;
  now: string;
  change: Change;
  note: string;
}[] = [
  {
    was: 'Radio (dot + label + description)',
    now: 'Choice wrapping Radio',
    change: 'changed',
    note: 'The row is a <label>: className, style and onClick land on it. Legacy margins are gone.',
  },
  {
    was: 'label / children',
    now: 'Choice label',
    change: 'same',
    note: '`label` wins over `children`, as before. One line, truncated (Nucleon Label).',
  },
  {
    was: 'tooltip / tooltipConfig',
    now: 'Choice labelTrailing: info glyph + Nucleon Tooltip',
    change: 'changed',
    note: '`tooltipConfig.title` wins over `tooltip`; its other props are dropped with a warning.',
  },
  {
    was: 'description',
    now: 'Choice description',
    change: 'same',
    note: '',
  },
  {
    was: 'disabled (Radio or Radio.Group)',
    now: 'Choice isDisabled / RadioGroup isDisabled',
    change: 'same',
    note: "A radio's own `disabled` wins over the group's.",
  },
  {
    was: 'value (string | number | boolean)',
    now: 'Radio value = String(value)',
    change: 'changed',
    note: "onChange's target.value keeps the radio's own value and type.",
  },
  {
    was: 'onChange (Radio and Radio.Group)',
    now: 'RadioGroup onValueChange, synthesised into RadioChangeEvent',
    change: 'same',
    note: "The radio's own onChange fires before the group's, as before.",
  },
  {
    was: 'checked / defaultChecked outside a group',
    now: 'a RadioGroup of one around the radio',
    change: 'changed',
    note: 'A Nucleon radio is only checkable inside a group.',
  },
  {
    was: 'Radio.Group',
    now: 'RadioGroup (atom), not ChoiceGroup',
    change: 'changed',
    note: 'ChoiceGroup takes options only; DS groups take children. A column 8 px apart.',
  },
  {
    was: 'Radio.Group options',
    now: 'the same Choice rows',
    change: 'same',
    note: '',
  },
  {
    was: 'Radio.Group fullWidth',
    now: 'a full-width row, equal widths, 16 px apart',
    change: 'changed',
    note: '',
  },
  {
    was: 'Radio.Group big',
    now: '-',
    change: 'dropped',
    note: 'One Nucleon height; warned. Button groups keep it (legacy).',
  },
  {
    was: 'Radio.Button, optionType="button", a Radio.Button child',
    now: 'legacy fallback',
    change: 'same',
    note: 'The legacy button / group in LegacyDesignScope, caller content in OuterDesignScope (until batch 8).',
  },
  {
    was: 'class hooks and test ids',
    now: 'kept on the Nucleon nodes',
    change: 'same',
    note: 'Row: ds-radio-field ds-radio ant-radio-wrapper + state; span.ds-radio-box.ant-radio around the circle (ds-radio-inner); group: ds-radio-group. data-*, aria-*, id on the radio.',
  },
  {
    was: 'autoFocus / tabIndex',
    now: 'focus on mount / tabIndex on the radio',
    change: 'same',
    note: '',
  },
];
