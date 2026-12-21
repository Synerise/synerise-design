import type { SpinnerSize } from '@synerise/nucleon/Spinner';
import type { TextSize } from '@synerise/nucleon/Text';

import type { LoaderProps } from '../Loader.types';

export type Change = 'same' | 'renamed' | 'changed' | 'dropped';

/** One decision the adapter took about a prop it was given. */
export type Note = { prop: string; change: Change; message: string };

export type LegacyLook = Pick<LoaderProps, 'size' | 'color' | 'fontSize'>;

export type MappedLook = {
  spinnerSize: SpinnerSize;
  headingSize: TextSize;
  notes: Note[];
};

const SPINNER_SIZES: Record<NonNullable<LoaderProps['size']>, SpinnerSize> = {
  S: 'sm',
  M: 'md',
  L: 'lg',
};

const HEADING_SIZES: Record<NonNullable<LoaderProps['fontSize']>, TextSize> = {
  small: 'base',
  medium: 'lg',
};

export const mapLoaderLook = ({
  size = 'M',
  color = 'grey',
  fontSize = 'small',
}: LegacyLook): MappedLook => {
  const notes: Note[] = [];
  if (color !== 'grey') {
    notes.push({
      prop: 'color',
      change: 'dropped',
      message: 'A Nucleon spinner takes the colour of the text around it.',
    });
  }
  return {
    spinnerSize: SPINNER_SIZES[size] ?? 'md',
    headingSize: HEADING_SIZES[fontSize] ?? 'base',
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
    was: 'size="S" | "M" | "L"',
    now: 'Spinner size sm | md | lg',
    change: 'changed',
    note: '12 / 20 / 40 px become 16 / 24 / 32 px.',
  },
  {
    was: 'label',
    now: 'Text size="sm" tone="muted" beside or under the Spinner',
    change: 'changed',
    note: 'Shown and hidden from assistive technology; the Spinner says "Loading" (DS.LOADER.LOADING).',
  },
  {
    was: 'labelPosition="right" | "bottom"',
    now: 'a row, or a centred column',
    change: 'same',
    note: '',
  },
  {
    was: 'text, fontSize',
    now: 'Text weight="medium" above, base or lg',
    change: 'changed',
    note: '',
  },
  {
    was: 'percent, percentFormatter',
    now: 'a second Text after the label',
    change: 'same',
    note: '',
  },
  {
    was: 'mode="absolute"',
    now: 'absolute, centred on the parent',
    change: 'changed',
    note: 'Now truly centred (translate -50 %).',
  },
  {
    was: 'color',
    now: 'currentColor',
    change: 'dropped',
    note: 'grey, the default, needs no warning.',
  },
];
