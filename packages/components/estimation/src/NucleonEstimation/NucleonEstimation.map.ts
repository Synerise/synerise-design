import type {
  EstimationSegment,
  EstimationTone,
} from '@synerise/nucleon/Estimation';

import type {
  EstimationBaseProps,
  EstimationProgressValue,
} from '../Estimation.types';

/** One decision the adapter took about a prop it was given. */
export type Note = { prop: string; message: string };

/** A neutral colour: the bar's empty track or a DS grey. Nucleon has no neutral segment tone. */
const NEUTRAL_COLOR =
  /--ds-progressbar-bar-bg-track\b|^(?:var\(\s*)?(?:--ds-color-custom-)?gr[ae]y(?:-\d{2,3})?\s*\)?$/;

const isNeutral = (color: string) =>
  NEUTRAL_COLOR.test(color.trim().toLowerCase());

const hasLabel = (label: unknown) =>
  label !== undefined && label !== null && label !== '';

/** The role a semantic colour token names, e.g. `--ds-color-background-danger-solid`. */
const TOKEN_ROLES: [RegExp, EstimationTone][] = [
  [/\bsuccess\b/, 'success'],
  [/\bwarning\b/, 'warning'],
  [/\b(danger|error|destructive)\b/, 'destructive'],
  [/\binfo\b/, 'info'],
  [/--ds-progressbar-bar-fill-default\b/, 'primary'],
];

/** DS custom-colour names (`yellow-500`, `--ds-color-custom-yellow-500`) by the status they stand for. */
const CUSTOM_COLOR_TONES: Record<string, EstimationTone> = {
  green: 'success',
  fern: 'success',
  yellow: 'warning',
  orange: 'warning',
  red: 'destructive',
  mars: 'destructive',
  cyan: 'info',
  blue: 'primary',
};

const CUSTOM_COLOR_NAME =
  /^(?:var\(\s*)?(?:--ds-color-custom-)?([a-z]+)(?:-\d{2,3})?\s*\)?$/;

/** The tone a legacy segment colour stands for, or undefined when it names no role. */
export const toneFromColor = (color: string): EstimationTone | undefined => {
  const value = color.trim().toLowerCase();
  const role = TOKEN_ROLES.find(([pattern]) => pattern.test(value));
  if (role) {
    return role[1];
  }
  const name = CUSTOM_COLOR_NAME.exec(value)?.[1];
  return name ? CUSTOM_COLOR_TONES[name] : undefined;
};

const DROPPED_SEGMENT_KEYS = ['onClick', 'tooltip', 'tooltipProps'] as const;

/**
 * Legacy progress values → Nucleon segments. Neutral segments at the end are the remainder, which Nucleon
 * leaves as the empty track, so they are left out; a colour that names no role is primary. No values, no bar.
 */
export const toSegments = (
  values: EstimationProgressValue[] | undefined,
): { segments: EstimationSegment[] | undefined; notes: Note[] } => {
  const notes: Note[] = [];
  if (!values?.length) {
    return { segments: undefined, notes };
  }
  let end = values.length;
  while (end > 0 && isNeutral(values[end - 1].color)) {
    end -= 1;
  }
  if (values.slice(end).some(({ label }) => hasLabel(label))) {
    notes.push({
      prop: 'progressBarValues.color',
      message:
        'A neutral segment at the end is the empty remainder of the bar; it and its legend entry are dropped.',
    });
  }
  const segments: EstimationSegment[] = [];
  for (const { percent, color, label, ...rest } of values.slice(0, end)) {
    for (const key of DROPPED_SEGMENT_KEYS) {
      if (rest[key] !== undefined) {
        notes.push({
          prop: `progressBarValues.${key}`,
          message:
            'Nucleon segments take no click handler or tooltip; it is dropped.',
        });
      }
    }
    const tone = toneFromColor(color);
    if (!tone) {
      notes.push({
        prop: 'progressBarValues.color',
        message: `"${color}" names no status, so the segment is primary. Pass a success, warning, danger or info colour to get that tone.`,
      });
    }
    segments.push({ value: percent, tone: tone ?? 'primary', label });
  }
  return { segments, notes };
};

/** Legacy loading → Nucleon's: the figure is loading; `{ total: true }` also shows the total as a skeleton. */
export const toLoading = (isLoading: EstimationBaseProps['isLoading']) => ({
  isLoading: Boolean(isLoading),
  isTotalLoading: typeof isLoading === 'object' && Boolean(isLoading.total),
});

/** Every legacy prop, what it became and the decision row behind it (estimation-NN). */
export const MAPPING: Record<string, string> = {
  root: 'Nucleon Estimation root + ds-estimation and the legacy Wrapper / Inner hooks (estimation-01)',
  value:
    'value, in a span with the legacy EstimationTitle hook (estimation-02)',
  label: 'label (estimation-03)',
  tooltip: 'tooltip: Nucleon info glyph + tooltip (estimation-03)',
  tooltipConfig: 'dropped with a warning (estimation-04)',
  total: 'total (estimation-05)',
  isLoading:
    'isLoading; an object { total } also sets isTotalLoading (estimation-06)',
  progressBarValues:
    'progress: colour → tone, trailing neutral remainder left out, [] → no bar, legend dots by tone; segment onClick / tooltip dropped (estimation-07, estimation-08, estimation-13, estimation-14)',
  errorMessage: 'error (estimation-09)',
  calculatedDate:
    'calculatedAt: a <time> with the DS relative date, in the legacy EstimationCalculatedDate hook (estimation-10)',
  texts: 'calculatedLabel / loadingLabel, DS translations (estimation-11)',
  footerButtons:
    'actions, in a display:contents host carrying data-testid="estimation-footer" (estimation-12)',
  ref: 'the root, under design="nucleon" only (estimation-01)',
  card: 'Nucleon Surface panel with body and footer sections, no dashed divider (estimation-15)',
};
