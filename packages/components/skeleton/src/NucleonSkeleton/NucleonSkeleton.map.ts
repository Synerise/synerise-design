import type { SkeletonShape } from '@synerise/nucleon/Skeleton';

import type { SkeletonProps } from '../Skeleton.types';

export type Change = 'same' | 'renamed' | 'changed' | 'dropped';

/** One decision the adapter took about a prop it was given. */
export type Note = { prop: string; change: Change; message: string };

export type MappedBar = {
  shape: Extract<SkeletonShape, 'text' | 'rect'>;
  /** A rect's height in px; a text line keeps Nucleon's own. */
  height?: number;
};

const LARGE_BAR_HEIGHT = 32;

/** S and M are a Nucleon text line; L and an explicit height are a rect of that height. */
export const mapBar = ({
  size = 'M',
  height,
}: Pick<SkeletonProps, 'size' | 'height'>): MappedBar => {
  if (height !== undefined) {
    return { shape: 'rect', height };
  }
  return size === 'L'
    ? { shape: 'rect', height: LARGE_BAR_HEIGHT }
    : { shape: 'text' };
};

export const mapSkeletonNotes = ({
  width,
}: Pick<SkeletonProps, 'width'>): Note[] =>
  width === undefined
    ? []
    : [
        {
          prop: 'width',
          change: 'dropped',
          message:
            'It tuned the sweep animation, which Nucleon replaces with a pulse.',
        },
      ];

/** The SkeletonAvatar sizes, in px. */
export const AVATAR_SIZE = { S: 24, M: 40, L: 84, XL: 120 } as const;

/** The legacy API row by row, for the package docs and the compat page. */
export const MAPPING: {
  was: string;
  now: string;
  change: Change;
  note: string;
}[] = [
  {
    was: 'size="S" | "M"',
    now: 'shape="text"',
    change: 'changed',
    note: 'A 14 px text line (M was 16 px).',
  },
  {
    was: 'size="L", height',
    now: 'shape="rect" at 32 px or at height',
    change: 'changed',
    note: '',
  },
  {
    was: 'numberOfSkeletons (default 2)',
    now: 'one Skeleton per bar',
    change: 'changed',
    note: '8 px apart, the last text line 60 % wide; each bar keeps the ds-skeleton class.',
  },
  {
    was: 'width',
    now: '—',
    change: 'dropped',
    note: 'It tuned the sweep animation.',
  },
  {
    was: '12 px container padding, 15 px gap',
    now: '—',
    change: 'dropped',
    note: 'No padding; the Nucleon 8 px gap.',
  },
  {
    was: 'sweep animation',
    now: 'opacity pulse',
    change: 'changed',
    note: 'Stops under prefers-reduced-motion.',
  },
  {
    was: 'SkeletonAvatar shape circle | square, size S–XL',
    now: 'shape circle | rect, sized by style',
    change: 'renamed',
    note: '',
  },
  {
    was: 'OrderedListSkeleton, DropdownSkeleton, CheckboxSkeleton',
    now: 'Nucleon text lines',
    change: 'changed',
    note: 'CheckboxSkeleton keeps its ds-checkbox.',
  },
];
