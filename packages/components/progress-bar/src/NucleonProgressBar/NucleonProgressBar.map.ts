import type { ProgressSize, ProgressTone } from '@synerise/nucleon/Progress';

import type { ProgressProps } from '../ProgressBar.types';

export type Change = 'same' | 'renamed' | 'changed' | 'dropped';

/** One decision the adapter took about a prop it was given. */
export type Note = { prop: string; change: Change; message: string };

export type LegacyLook = Pick<
  ProgressProps,
  'customColor' | 'thin' | 'containerStyles'
>;

export type MappedLook = {
  tone: ProgressTone;
  size: ProgressSize;
  notes: Note[];
};

/** The role a semantic colour token names, e.g. `--ds-color-background-danger-solid`. */
const TOKEN_ROLES: [RegExp, ProgressTone][] = [
  [/\bsuccess\b/, 'success'],
  [/\bwarning\b/, 'warning'],
  [/\b(danger|error|destructive)\b/, 'destructive'],
  [/\binfo\b/, 'info'],
  [/--ds-progressbar-bar-fill-default\b/, 'primary'],
];

/** DS custom-colour names (`green`, `red-600`) by the status they stand for. */
const CUSTOM_COLOR_TONES: Record<string, ProgressTone> = {
  green: 'success',
  fern: 'success',
  yellow: 'warning',
  orange: 'warning',
  red: 'destructive',
  mars: 'destructive',
  cyan: 'info',
  blue: 'primary',
};

const CUSTOM_COLOR_NAME = /^([a-z]+)(-\d{2,3})?$/;

/** The tone a legacy `customColor` stands for, or undefined when it names no role. */
export const toneFromColor = (color: string): ProgressTone | undefined => {
  const value = color.trim().toLowerCase();
  const role = TOKEN_ROLES.find(([pattern]) => pattern.test(value));
  if (role) {
    return role[1];
  }
  const name = CUSTOM_COLOR_NAME.exec(value)?.[1];
  return name ? CUSTOM_COLOR_TONES[name] : undefined;
};

export const mapProgressLook = ({
  customColor,
  thin = false,
  containerStyles,
}: LegacyLook): MappedLook => {
  const notes: Note[] = [];
  let tone: ProgressTone = 'primary';
  if (customColor) {
    const mapped = toneFromColor(customColor);
    if (mapped) {
      tone = mapped;
    } else {
      notes.push({
        prop: 'customColor',
        change: 'changed',
        message: `"${customColor}" names no status, so the bar is primary. Pass a success, warning, danger or info colour to get that tone.`,
      });
    }
  }
  if (containerStyles !== undefined) {
    notes.push({
      prop: 'containerStyles',
      change: 'dropped',
      message: 'It never applied; pass style instead.',
    });
  }
  return { tone, size: thin ? 'sm' : 'md', notes };
};

/** How full each of `steps` equal bars is, in percent of its own share. */
export const stepValues = (percent: number, steps: number): number[] => {
  const count = Math.max(1, Math.floor(steps));
  const share = 100 / count;
  return Array.from({ length: count }, (_, index) =>
    Math.min(100, Math.max(0, ((percent - index * share) / share) * 100)),
  );
};

/** The legacy API row by row, for the package docs and the compat page. */
export const MAPPING: {
  was: string;
  now: string;
  change: Change;
  note: string;
}[] = [
  {
    was: 'percent',
    now: 'Progress value (role=progressbar, max 100)',
    change: 'same',
    note: 'The default stays 50; the value is clamped to 0–100, the text is not.',
  },
  {
    was: 'label (stacked)',
    now: 'Text sm medium + the percent as Text sm muted, above the bar',
    change: 'changed',
    note: 'The label names the progressbar (aria-labelledby).',
  },
  {
    was: 'description',
    now: 'Text sm muted under the bar',
    change: 'changed',
    note: 'Describes the progressbar (aria-describedby); hidden when inline, as before.',
  },
  {
    was: 'inline',
    now: 'a row: the bar, then the label or the percent as Text sm muted',
    change: 'same',
    note: '',
  },
  {
    was: 'thin',
    now: 'size="sm" (4 px); otherwise md (6 px)',
    change: 'same',
    note: '',
  },
  {
    was: 'customColor',
    now: 'tone',
    change: 'changed',
    note: 'A success / warning / danger / info token or custom colour picks that tone; anything else is primary, with a warning.',
  },
  {
    was: 'steps',
    now: 'one Progress per step, 2 px apart, inside one progressbar',
    change: 'changed',
    note: 'The step bars are hidden from assistive technology; the row carries the value.',
  },
  {
    was: 'width',
    now: 'the width of each bar',
    change: 'same',
    note: '',
  },
  {
    was: 'containerStyles',
    now: '—',
    change: 'dropped',
    note: 'It never applied; a warning points to style.',
  },
  {
    was: 'ProgressTiles',
    now: 'the legacy ProgressTiles, in both designs',
    change: 'same',
    note: 'No Nucleon match: segments share one track and take tones, not a colour per tile.',
  },
  {
    was: 'Multivalue',
    now: 'the legacy Multivalue, in both designs',
    change: 'same',
    note: 'No Nucleon match: segments take no tooltip, click or free colour.',
  },
];
