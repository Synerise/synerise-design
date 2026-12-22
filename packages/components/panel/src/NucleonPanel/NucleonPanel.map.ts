import type { BoxProps } from '@synerise/ds-flex-box';
import type { SurfacePadding } from '@synerise/nucleon/Surface';

import { DEFAULT_PADDING } from '../Panel.const';
import type { PanelProps } from '../Panel.types';

/** One decision the adapter took about a prop it was given. */
export type Note = { prop: string; message: string };

/** Every legacy prop and how the adapter carries it; the row ids are on the batch-10 decision page. */
export const MAPPING: Record<string, string> = {
  root: 'the bordered box → Nucleon Surface kind="panel" (panel-01)',
  label:
    'label / tooltip / tooltipConfig → ds-form-field FormFieldLabel above the surface (panel-02)',
  padding:
    'p / padding / px / py / pt / pr / pb / pl → Surface padding none / sm / md / lg; anything off the steps takes the nearest with a warning (panel-03)',
  radius: 'radius → dropped with a warning, Nucleon radius (panel-04)',
  greyBackground:
    'greyBackground → dropped with a warning, the panel keeps its line (panel-05)',
  boxProps:
    'other Box props (margins, size, layout, flex, type) → the surface renders as a Box; color / backgroundColor dropped with a warning (panel-06)',
  dom: 'ref / className / style on the outer div, the rest on the surface (panel-07)',
};

/** ds-flex-box's default `theme.space`, for a render outside DSProvider. */
const DEFAULT_SPACE = [0, 8, 12, 16, 24, 32, 48, 64];

const STEPS: [number, SurfacePadding][] = [
  [0, 'none'],
  [8, 'sm'],
  [16, 'md'],
  [24, 'lg'],
];

type Side = 'top' | 'right' | 'bottom' | 'left';
const SIDES: Side[] = ['top', 'right', 'bottom', 'left'];

/** Padding props in the order Box emits them: a later one wins over an earlier one. */
const PADDING_PROPS: [keyof BoxProps, Side[]][] = [
  ['p', SIDES],
  ['padding', SIDES],
  ['pt', ['top']],
  ['paddingTop', ['top']],
  ['pr', ['right']],
  ['paddingRight', ['right']],
  ['pb', ['bottom']],
  ['paddingBottom', ['bottom']],
  ['pl', ['left']],
  ['paddingLeft', ['left']],
  ['px', ['left', 'right']],
  ['paddingX', ['left', 'right']],
  ['py', ['top', 'bottom']],
  ['paddingY', ['top', 'bottom']],
];

export const PADDING_KEYS = PADDING_PROPS.map(([key]) => key);

/** Props Nucleon's look replaces: the fill and the text colour are the panel's. */
export const COLOUR_KEYS = ['color', 'backgroundColor'] as const;

const PX_LENGTH = /^(-?\d+(?:\.\d+)?)(?:px)?$/;

/** One padding value in px as Box resolves it (an index into `theme.space`, else px), or NaN. */
const toPx = (value: unknown, space: readonly number[]): number => {
  if (typeof value === 'number') {
    return Number.isInteger(value) && value >= 0 && value < space.length
      ? space[value]
      : value;
  }
  const match = typeof value === 'string' ? PX_LENGTH.exec(value.trim()) : null;
  return match ? Number(match[1]) : Number.NaN;
};

/** A CSS padding shorthand's sides: 1 to 4 values, top / right / bottom / left. */
const shorthandSides = (value: unknown, space: readonly number[]): number[] => {
  if (typeof value !== 'string') {
    return SIDES.map(() => toPx(value, space));
  }
  const parts = value.trim().split(/\s+/);
  const [top, right = top, bottom = top, left = right] = parts;
  return [top, right, bottom, left].map((part) => toPx(part, space));
};

const nearestStep = (px: number): [number, SurfacePadding] =>
  STEPS.reduce((best, step) =>
    Math.abs(step[0] - px) <= Math.abs(best[0] - px) ? step : best,
  );

/**
 * The Surface padding for the legacy padding props. An even 0 / 8 / 16 / 24 maps to its step; anything
 * else takes the step nearest its largest side, with a note. Panel's default 8 px is `sm`.
 */
export const toSurfacePadding = (
  props: Partial<Record<keyof BoxProps, unknown>>,
  space: readonly number[] = DEFAULT_SPACE,
): { padding: SurfacePadding; note?: Note } => {
  const sides: Record<Side, number> = {
    top: DEFAULT_PADDING,
    right: DEFAULT_PADDING,
    bottom: DEFAULT_PADDING,
    left: DEFAULT_PADDING,
  };
  const given: string[] = [];
  let isResponsive = false;

  for (const [key, keySides] of PADDING_PROPS) {
    const raw = props[key];
    if (raw === undefined || raw === null) {
      continue;
    }
    const value = Array.isArray(raw) ? raw[0] : raw;
    isResponsive ||= Array.isArray(raw);
    given.push(`${key}=${JSON.stringify(raw)}`);
    const values =
      keySides.length === 4
        ? shorthandSides(value, space)
        : keySides.map(() => toPx(value, space));
    keySides.forEach((side, index) => {
      sides[side] = values[index];
    });
  }

  const values = SIDES.map((side) => sides[side]);
  const known = values.filter((value) => Number.isFinite(value));
  const isEven =
    known.length === 4 && known.every((value) => value === known[0]);
  const exact = isEven
    ? STEPS.find(([stepPx]) => stepPx === known[0])
    : undefined;
  if (exact && !isResponsive) {
    return { padding: exact[1] };
  }
  const [px, padding] = nearestStep(
    known.length ? Math.max(...known) : DEFAULT_PADDING,
  );
  return {
    padding,
    note: {
      prop: 'padding',
      message: `${given.join(' ')} is not a Nucleon padding step; the panel takes ${padding} (${px} px)`,
    },
  };
};

/** Notes for the props Nucleon's panel drops. */
export const droppedNotes = (props: PanelProps): Note[] => {
  const notes: Note[] = [];
  if (props.radius !== undefined) {
    notes.push({
      prop: 'radius',
      message: 'a Nucleon panel has one radius; the prop is dropped',
    });
  }
  if (props.greyBackground !== undefined) {
    notes.push({
      prop: 'greyBackground',
      message:
        'a Nucleon panel has its line and no shadow; the prop is dropped',
    });
  }
  for (const key of COLOUR_KEYS) {
    if (props[key] !== undefined) {
      notes.push({
        prop: key,
        message:
          "the panel's fill and text colour are Nucleon's; the prop is dropped",
      });
    }
  }
  return notes;
};
