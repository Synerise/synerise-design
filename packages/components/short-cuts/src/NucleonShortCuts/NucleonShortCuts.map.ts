import type { KbdTone } from '@synerise/nucleon/Kbd';

import type { ShortCutsProps } from '../ShortCuts.types';

export type Change = 'same' | 'renamed' | 'changed' | 'dropped';

/** A light cap is Nucleon's default; a dark one sits on a dark or coloured surface. */
export const mapKbdTone = (color: ShortCutsProps['color']): KbdTone =>
  color === 'dark' ? 'inherit' : 'default';

/** The legacy API row by row, for the package docs and the compat page. */
export const MAPPING: {
  was: string;
  now: string;
  change: Change;
  note: string;
}[] = [
  {
    was: 'size="S" | "L"',
    now: 'one 20 px cap',
    change: 'changed',
    note: '18 / 24 px become 20 px.',
  },
  {
    was: 'color="light" | "dark"',
    now: 'tone="default" | "inherit"',
    change: 'renamed',
    note: 'inherit takes the text colour around it, with no fill.',
  },
  {
    was: 'icon',
    now: 'a Nucleon Icon at 16 px (--nc-icon-size)',
    change: 'changed',
    note: 'Converted with toNucleonIcon; was 12 px.',
  },
  {
    was: 'autoWidth',
    now: 'always',
    change: 'changed',
    note: 'A cap grows with its text from a 20 px square.',
  },
  {
    was: 'div root',
    now: '<kbd class="ds-short-cuts">',
    change: 'changed',
    note: 'Rest props, style and data-testid on the kbd.',
  },
];
