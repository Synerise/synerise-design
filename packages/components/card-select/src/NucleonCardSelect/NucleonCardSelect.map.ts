import type { ReactNode } from 'react';

import { toNucleonGlyph } from '@synerise/ds-core';

import type {
  CardSelectAlignType,
  CardSelectProps,
  CardSelectSizeType,
} from '../CardSelect.types';

export type Change = 'same' | 'renamed' | 'changed' | 'dropped';

/** The legacy API row by row, for the package docs and the compat page. */
export const MAPPING: {
  was: string;
  now: string;
  change: Change;
  note: string;
}[] = [
  {
    was: 'CardWrapper > Container (div with a tick)',
    now: 'div.ds-card-select-wrapper > div.ds-card-select > CardSelect',
    change: 'changed',
    note: 'Nucleon’s card is a label around a checkbox; the two legacy divs stay around it.',
  },
  {
    was: 'value / onChange / onClick',
    now: 'isChecked / onCheckedChange',
    change: 'renamed',
    note: 'A pick calls onClick when given, otherwise onChange(!value), as before.',
  },
  {
    was: 'title / description',
    now: 'title / description',
    change: 'same',
    note: 'The description still shows in medium cards only.',
  },
  {
    was: 'icon',
    now: 'icon (a glyph, 96 px or 48 px, muted)',
    change: 'changed',
    note: 'A ds-icon glyph or <Icon component>; anything else renders the legacy card.',
  },
  {
    was: 'iconSize / tickSize',
    now: 'the size’s own (96 / 48 px)',
    change: 'dropped',
    note: 'Nucleon sizes the illustration and the control by the card size; a one-time warning.',
  },
  {
    was: 'size small / medium',
    now: 'size sm / md',
    change: 'renamed',
    note: 'Padding, illustration and title per Nucleon size.',
  },
  {
    was: 'elementsPosition left / center / right',
    now: 'align start / center / end',
    change: 'renamed',
    note: 'The control takes the corner the content leaves free.',
  },
  {
    was: 'tickVisible',
    now: 'hasIndicator',
    change: 'renamed',
    note: 'Hidden, the control still takes the keyboard and the card shows focus.',
  },
  {
    was: 'customTickVisible / customTickVisibleComponent',
    now: 'aside',
    change: 'renamed',
    note: 'The node in the corner opposite the control.',
  },
  {
    was: 'infoTooltipProps',
    now: 'info',
    change: 'changed',
    note: 'The tooltip’s title in Nucleon’s info button (DS.CARD-SELECT.INFO); other tooltip props are dropped with a warning.',
  },
  {
    was: 'tagProps / tagTooltipProps',
    now: 'tag (a small ds-tag, in ds-tooltip when given)',
    change: 'changed',
    note: 'Inside the card, 8 px from the top, in place of the ribbon over its edge.',
  },
  {
    was: 'disabled / error',
    now: 'isDisabled / isInvalid',
    change: 'renamed',
    note: 'Faded and out of reach; the 2 px destructive edge.',
  },
  {
    was: 'raised',
    now: 'Nucleon’s card',
    change: 'dropped',
    note: 'Nucleon has one card look; a one-time warning.',
  },
  {
    was: 'stretchToFit',
    now: 'height 100% on the wrappers and the card',
    change: 'same',
    note: 'The card fills its cell’s height, as before.',
  },
  {
    was: 'className',
    now: 'on div.ds-card-select',
    change: 'same',
    note: 'Where legacy put it, so styled(CardSelect) still reaches the card.',
  },
  {
    was: 'CardSelectGroup (grid, 24 px padding)',
    now: 'a grid on Nucleon’s gaps (24 px, 16 px in small)',
    change: 'changed',
    note: 'Independent cards, as before; no padding, as Nucleon’s group.',
  },
];

export const toNucleonSize = (size: CardSelectSizeType | undefined) =>
  size === 'small' ? 'sm' : 'md';

export const toNucleonAlign = (position: CardSelectAlignType | undefined) => {
  if (position === 'left') {
    return 'start';
  }
  if (position === 'right') {
    return 'end';
  }
  return 'center';
};

/** A Nucleon card takes a glyph only; any other icon keeps the legacy card. */
export const hasNucleonIcon = (icon: ReactNode) =>
  icon === undefined ||
  icon === null ||
  icon === false ||
  toNucleonGlyph(icon) !== undefined;

/** The props Nucleon has no place for, set by the caller. */
export const droppedProps = ({
  iconSize,
  tickSize,
  raised,
}: Pick<CardSelectProps, 'iconSize' | 'tickSize' | 'raised'>) =>
  [
    iconSize !== undefined && 'iconSize',
    tickSize !== undefined && 'tickSize',
    raised && 'raised',
  ].filter((prop): prop is string => Boolean(prop));
