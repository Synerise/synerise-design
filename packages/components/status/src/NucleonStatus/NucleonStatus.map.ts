import type { TagTone } from '@synerise/nucleon/Tag';

import type { StatusProps, StatusType } from '../Status.types';

export type Change = 'same' | 'renamed' | 'changed' | 'dropped';

/** One decision the adapter took about a prop it was given. */
export type Note = { prop: string; change: Change; message: string };

export type LegacyLook = Pick<StatusProps, 'type' | 'color' | 'dashed'>;

export type MappedLook = {
  tone: TagTone;
  /** Nucleon has no form for it: the legacy status renders this one. */
  useLegacy: boolean;
  notes: Note[];
};

const TYPE_TONES: Record<Exclude<StatusType, 'custom'>, TagTone> = {
  primary: 'info',
  info: 'info',
  success: 'success',
  warning: 'warning',
  danger: 'destructive',
  default: 'neutral',
  disabled: 'neutral',
};

/** The DS's own status-pill variants, as Nucleon feedback tones; an unknown type is neutral. */
export const mapStatusTone = (type?: string): TagTone =>
  TYPE_TONES[type as keyof typeof TYPE_TONES] ?? 'neutral';

export const mapStatusLook = ({
  type = 'primary',
  dashed,
}: LegacyLook): MappedLook => {
  if (type === 'custom') {
    return {
      tone: 'neutral',
      useLegacy: true,
      notes: [
        {
          prop: 'type',
          change: 'changed',
          message:
            'A Nucleon tag has tones, not free colours: the legacy status renders type="custom".',
        },
      ],
    };
  }
  const notes: Note[] = [];
  if (dashed) {
    notes.push({
      prop: 'dashed',
      change: 'dropped',
      message:
        'A Nucleon tag has no dashed border; the label carries the state.',
    });
  }
  return { tone: mapStatusTone(type), useLegacy: false, notes };
};

/** The legacy API row by row, for the package docs and the compat page. */
export const MAPPING: {
  was: string;
  now: string;
  change: Change;
  note: string;
}[] = [
  {
    was: 'the status pill',
    now: 'Tag size="sm" variant="outline"',
    change: 'changed',
    note: "Nucleon's recipe for an object's status.",
  },
  {
    was: 'label',
    now: 'the tag label',
    change: 'same',
    note: '',
  },
  {
    was: 'type primary | info | success | warning | danger | default | disabled',
    now: 'tone info | info | success | warning | destructive | neutral | neutral',
    change: 'renamed',
    note: 'An unknown type is neutral, as before. disabled is a state, not an inert tag: no 50 % opacity.',
  },
  {
    was: 'type="custom", color',
    now: 'the legacy status',
    change: 'changed',
    note: 'Nucleon has tones, not free colours.',
  },
  {
    was: 'dashed',
    now: '—',
    change: 'dropped',
    note: '',
  },
  {
    was: 'onClick',
    now: 'the tag rendered as <button type="button">',
    change: 'changed',
    note: 'Reachable by keyboard; the ref is the button.',
  },
];
