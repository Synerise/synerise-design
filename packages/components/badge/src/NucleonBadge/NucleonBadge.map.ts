import { isValidElement, type ReactNode } from 'react';

import type { BadgeKind, BadgeTone } from '@synerise/nucleon/Badge';

import type { BadgeProps } from '../Badge.types';

export type Change = 'same' | 'renamed' | 'changed' | 'dropped';

/** One decision the adapter took about a prop it was given. */
export type Note = { prop: string; change: Change; message: string };

export type LegacyLook = Pick<
  BadgeProps,
  | 'status'
  | 'count'
  | 'dot'
  | 'flag'
  | 'pulsing'
  | 'variant'
  | 'customColor'
  | 'overflowCount'
>;

export type MappedLook = {
  /** Nothing to show: no dot and no count. */
  kind: BadgeKind | null;
  tone: BadgeTone;
  count: number;
  max: number;
  /** Nucleon has no form for it: the legacy badge renders this one. */
  useLegacy: boolean;
  notes: Note[];
};

const DEFAULT_OVERFLOW_COUNT = 99;

// Call sites also cast success / error / info to BadgeStatus; they are read by meaning too.
const STATUS_TONES: Record<string, BadgeTone> = {
  active: 'success',
  inactive: 'neutral',
  blocked: 'destructive',
  processing: 'info',
  warning: 'warning',
  success: 'success',
  error: 'destructive',
  info: 'info',
};

/** The legacy badge is red without a status, so a bare count or dot keeps that meaning. */
export const mapBadgeTone = (status?: string): BadgeTone => {
  if (status === undefined) {
    return 'destructive';
  }
  return STATUS_TONES[status] ?? 'neutral';
};

const hasCountValue = (count: ReactNode): boolean =>
  count !== undefined &&
  count !== null &&
  count !== false &&
  count !== 0 &&
  count !== '0';

/** A number, or a string of digits; anything else (a word, an element) has no Nucleon form. */
export const toCountNumber = (count: ReactNode): number | null => {
  if (typeof count === 'number' && Number.isFinite(count)) {
    return count;
  }
  if (typeof count === 'string' && /^\d+$/.test(count.trim())) {
    return Number(count);
  }
  return null;
};

export const mapBadgeLook = ({
  status,
  count,
  dot,
  flag,
  pulsing,
  variant,
  customColor,
  overflowCount = DEFAULT_OVERFLOW_COUNT,
}: LegacyLook): MappedLook => {
  const hasCount = hasCountValue(count);
  // As in the legacy badge: a present count wins over the dot that a status turns on.
  const isDot = dot !== undefined ? dot : status !== undefined && !hasCount;
  const showCount = !isDot && hasCount;
  const countNumber = showCount ? toCountNumber(count) : null;
  const look: MappedLook = {
    kind: isDot ? 'dot' : showCount ? 'count' : null,
    tone: mapBadgeTone(status),
    count: countNumber ?? 0,
    max: overflowCount,
    useLegacy: false,
    notes: [],
  };

  if (customColor) {
    look.useLegacy = true;
    look.notes.push({
      prop: 'customColor',
      change: 'changed',
      message:
        'A Nucleon badge has tones, not free colours: the legacy badge renders this one.',
    });
  }
  if (showCount && countNumber === null) {
    look.useLegacy = true;
    look.notes.push({
      prop: 'count',
      change: 'changed',
      message: isValidElement(count)
        ? 'A Nucleon count holds a number, not an element: the legacy badge renders this one.'
        : 'A Nucleon count holds a number, not a word: the legacy badge renders this one.',
    });
  }
  if (look.useLegacy) {
    return look;
  }
  if (flag) {
    look.notes.push({
      prop: 'flag',
      change: 'dropped',
      message: 'A Nucleon dot has no halo rings.',
    });
  }
  if (pulsing) {
    look.notes.push({
      prop: 'pulsing',
      change: 'dropped',
      message:
        'A Nucleon dot does not pulse yet: it stays still, in the same tone.',
    });
  }
  // solid, solid-ring and outlined all map to the one Nucleon count: only outline is a change.
  if (showCount && variant === 'outline') {
    look.notes.push({
      prop: 'variant',
      change: 'changed',
      message:
        'A Nucleon count has one look, the full tone: outline renders solid.',
    });
  }
  return look;
};

/** The legacy API row by row, for the package docs and the compat page. */
export const MAPPING: {
  was: string;
  now: string;
  change: Change;
  note: string;
}[] = [
  {
    was: 'status active | inactive | blocked | processing | warning',
    now: 'tone success | neutral | destructive | info | warning',
    change: 'renamed',
    note: "Cast values 'success' / 'error' / 'info' are read the same way; other unknown values are neutral.",
  },
  {
    was: 'no status (the red default)',
    now: 'tone="destructive"',
    change: 'same',
    note: '',
  },
  {
    was: 'dot, or status without a count',
    now: 'kind="dot" size="md"',
    change: 'changed',
    note: 'The 6 px and 10 px dots become the 8 px Nucleon dot.',
  },
  {
    was: 'count, overflowCount',
    now: 'kind="count" count max',
    change: 'renamed',
    note: 'A number or a string of digits; 0 still hides the badge.',
  },
  {
    was: 'count as an element or a word',
    now: 'the legacy badge',
    change: 'changed',
    note: 'Nucleon counts hold numbers only.',
  },
  {
    was: 'children',
    now: 'isOverlay on span.ds-badge (position: relative)',
    change: 'changed',
    note: "Nucleon's corner (2 px out) and 2 px ring, not the legacy centring on the corner.",
  },
  {
    was: 'offset [x, y]',
    now: 'translate(x, y) on the badge',
    change: 'same',
    note: 'Applied from the Nucleon corner, only around children.',
  },
  {
    was: 'flag',
    now: '—',
    change: 'dropped',
    note: 'No halo rings.',
  },
  {
    was: 'pulsing',
    now: '—',
    change: 'dropped',
    note: 'A still dot until Nucleon has a live state.',
  },
  {
    was: 'variant solid | solid-ring, outlined',
    now: 'the one Nucleon count',
    change: 'same',
    note: 'An overlay already has its ring.',
  },
  {
    was: 'variant="outline"',
    now: 'the solid count',
    change: 'dropped',
    note: '',
  },
  {
    was: 'customColor',
    now: 'the legacy badge',
    change: 'changed',
    note: 'Nucleon has tones, not free colours.',
  },
  {
    was: 'text, BadgeWithLabel',
    now: 'a Nucleon dot and Text size="sm" in a row',
    change: 'changed',
    note: '',
  },
  {
    was: 'style',
    now: 'the dot or count element (the label row in text mode)',
    change: 'same',
    note: 'As in the legacy badge.',
  },
];
