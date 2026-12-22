import type { ActionsAlign } from '@synerise/nucleon/Actions';
import type { ToggleVariant } from '@synerise/nucleon/Toggle';

import type { ButtonGroupProps } from '../ButtonGroup.types';

type Change = 'same' | 'renamed' | 'changed' | 'dropped';
type Row = { was: string; now: string; change: Change; note: string };

const SIZE_HOOKS: Record<string, string> = { large: 'lg', small: 'sm' };

/** The legacy inner row's class hooks, kept on the Nucleon row. */
export const groupClassName = (size: ButtonGroupProps['size']): string => {
  const modifier = size ? SIZE_HOOKS[size] : undefined;
  return [
    'ant-btn-group',
    'ds-button-group-inner',
    modifier && `ant-btn-group-${modifier}`,
    modifier && `ds-button-group-${modifier}`,
  ]
    .filter(Boolean)
    .join(' ');
};

/** left → start, right → end; center has no Actions value and is an adapter style. */
export const toActionsAlign = (
  position: ButtonGroupProps['buttonsPosition'],
): ActionsAlign => (position === 'left' ? 'start' : 'end');

/** Ghost toggles make a ghost group; any solid one makes the segmented track. */
export const toToggleGroupVariant = (
  types: (string | undefined)[],
): ToggleVariant =>
  types.every((type) => type === 'ghost') ? 'ghost' : 'segment';

/** The props with no Nucleon counterpart that the caller set. */
export const droppedGroupProps = ({
  disabled,
  splitMode,
  error,
}: Pick<ButtonGroupProps, 'disabled' | 'splitMode' | 'error'>): string[] =>
  Object.entries({ disabled, splitMode, error })
    .filter(([, value]) => Boolean(value))
    .map(([prop]) => prop);

export const MAPPING: Row[] = [
  {
    was: 'ButtonGroup of ButtonToggles',
    now: 'ToggleGroup (segment if any toggle is solid, else ghost)',
    change: 'changed',
    note: 'Pressed values follow each toggle’s activated; clicks stay the toggles’ own.',
  },
  {
    was: 'ButtonGroup of other buttons',
    now: 'Actions',
    change: 'changed',
    note: 'Nucleon’s 8 px cluster (4 px for small buttons).',
  },
  {
    was: 'compact (default true): attached buttons',
    now: 'the Nucleon gap',
    change: 'changed',
    note: 'Nucleon has no attached-button group.',
  },
  {
    was: 'buttonsPosition left | right | center (default)',
    now: 'align start | end; center as an adapter style',
    change: 'same',
    note: '',
  },
  {
    was: 'fullWidth',
    now: 'the group and its buttons fill the row',
    change: 'same',
    note: '',
  },
  {
    was: 'size',
    now: 'passed to every child, as legacy',
    change: 'same',
    note: '',
  },
  {
    was: 'title, description',
    now: 'Text (sm, medium, as h4) above, Description below',
    change: 'same',
    note: '',
  },
  {
    was: 'splitMode, error, disabled',
    now: '—',
    change: 'dropped',
    note: 'Split seams, red seams and CSS-only disabled; each warns once.',
  },
  {
    was: 'class hooks ds-button-group, ds-button-group-inner, ds-button-group-{sm|lg}',
    now: 'the same, on the wrapper and the Nucleon row',
    change: 'same',
    note: '',
  },
  {
    was: 'ButtonDivider',
    now: 'Separator orientation="vertical"',
    change: 'renamed',
    note: '',
  },
];
