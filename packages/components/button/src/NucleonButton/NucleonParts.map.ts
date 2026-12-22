import type { ToggleProps } from '@synerise/nucleon/Toggle';

import type { ButtonToggleProps } from '../ButtonToggle/ButtonToggle.types';
import type { Change } from './NucleonButton.map';

type Row = { was: string; now: string; change: Change; note: string };

/** The ButtonToggle props Nucleon's Toggle has no counterpart for; each warns once when set. */
export const DROPPED_TOGGLE_PROPS = [
  'loading',
  'tagProps',
  'href',
  'error',
  'iconColor',
] as const;

/** `type` → Toggle variant: ghost stays ghost, solid becomes a segment (Nucleon's white card). */
export const toToggleVariant = (
  type: ButtonToggleProps['type'],
): NonNullable<ToggleProps['variant']> =>
  type === 'ghost' ? 'ghost' : 'segment';

/** The legacy Button type the toggle rendered, still given as its `ds-button-{type}` class hook. */
export const legacyToggleType = ({
  type,
  activated,
}: Pick<ButtonToggleProps, 'type' | 'activated'>): string => {
  if (type === 'ghost') {
    return 'ghost';
  }
  return activated ? 'primary' : 'secondary';
};

export const CREATOR_MAPPING: Row[] = [
  {
    was: 'Creator (48 px dashed button with a plus)',
    now: 'SlotButton size="lg"',
    change: 'same',
    note: 'Every legacy Creator was 48 px; the plus is SlotButton’s own.',
  },
  {
    was: 'label',
    now: 'children',
    change: 'renamed',
    note: 'Still in span[data-testid="ds-add-button-label"].',
  },
  {
    was: 'block',
    now: 'width: 100% (adapter style)',
    change: 'same',
    note: '',
  },
  {
    was: 'labelAlign (default center)',
    now: 'centred words in a full-width row; left is Nucleon’s start',
    change: 'same',
    note: 'Only a full-width row has room to align its words.',
  },
  {
    was: 'status={CreatorStatus.Error}',
    now: 'isInvalid',
    change: 'renamed',
    note: 'Red dashes and aria-invalid.',
  },
  {
    was: 'status={CreatorStatus.Upload}',
    now: '—',
    change: 'dropped',
    note: 'No upload look; warns once.',
  },
  {
    was: 'disabled',
    now: 'isDisabled',
    change: 'renamed',
    note: 'Opacity only; no base-subtle fill.',
  },
  {
    was: 'class ds-button-creator, ref, onClick, rest props',
    now: 'the same, on the <button>',
    change: 'same',
    note: 'No tooltip from aria-label: the legacy Creator showed none.',
  },
  {
    was: 'pressed fill',
    now: 'Nucleon’s :active',
    change: 'changed',
    note: '',
  },
];

export const BUTTON_TOGGLE_MAPPING: Row[] = [
  {
    was: 'ButtonToggle',
    now: 'Toggle',
    change: 'same',
    note: 'aria-pressed is new.',
  },
  {
    was: 'activated',
    now: 'isPressed',
    change: 'renamed',
    note: 'Still controlled by the caller’s onClick.',
  },
  {
    was: 'type="ghost"',
    now: 'variant="ghost"',
    change: 'same',
    note: 'Pressed is the accent fill, not brand-subtle.',
  },
  {
    was: 'type="solid" (default)',
    now: 'variant="segment"',
    change: 'changed',
    note: 'Pressed is Nucleon’s white card, not the blue primary.',
  },
  {
    was: 'size, mode="single-icon"',
    now: 'size sm / md / lg, or icon-sm / icon / icon-lg',
    change: 'same',
    note: 'As Button.',
  },
  {
    was: 'disabled',
    now: 'isDisabled',
    change: 'renamed',
    note: '',
  },
  {
    was: 'children, icon, mode',
    now: 'the same content as Button, in span.ds-button-label',
    change: 'same',
    note: 'Legacy icons become Nucleon icons.',
  },
  {
    was: 'tooltipProps',
    now: 'ds-tooltip around the toggle',
    change: 'same',
    note: 'Only the title is shown.',
  },
  {
    was: 'class hooks ds-button, ds-button-{type}',
    now: 'the same; type is the one legacy rendered (primary / secondary / ghost)',
    change: 'same',
    note: '',
  },
  {
    was: 'block, groupVariant, readOnly, htmlType, rest props',
    now: 'the same, as on Button',
    change: 'same',
    note: '',
  },
  {
    was: 'blur 200 ms after pointer-up',
    now: '—',
    change: 'dropped',
    note: 'Nucleon’s ring is :focus-visible only, so a click shows none.',
  },
  {
    was: 'loading, tagProps, href, error, iconColor',
    now: '—',
    change: 'dropped',
    note: 'A toggle has none of them; warns once.',
  },
];
