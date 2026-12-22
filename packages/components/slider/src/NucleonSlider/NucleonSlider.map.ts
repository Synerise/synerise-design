import type { ReactNode } from 'react';

import type { SliderSize, SliderTone } from '@synerise/nucleon/Slider';

import type {
  AllocationSliderProps,
  ColorMap,
  DefaultSliderProps,
  MarkObj,
  RangeSliderProps,
  SliderMarks,
  SliderProps,
} from '../Slider.types';
import { couldBeInverted, isMarksObjType } from '../utils/Slider.utils';

export type Change = 'same' | 'renamed' | 'changed' | 'dropped' | 'legacy';

export const isAllocationProps = (
  props: SliderProps,
): props is AllocationSliderProps =>
  'type' in props && props.type === 'allocation';

export const isRangeProps = (
  props: DefaultSliderProps | RangeSliderProps,
): props is RangeSliderProps => 'range' in props && props.range;

/** inverted (one or two thumbs) and reverse have no Nucleon counterpart: those sliders stay legacy. */
export const needsLegacySlider = (
  props: DefaultSliderProps | RangeSliderProps,
): boolean =>
  Boolean(props.reverse) ||
  couldBeInverted(
    isRangeProps(props) ? (props.value ?? []) : (props.value ?? 0),
    props.inverted,
  );

export const DEFAULT_VALUE = 50;

/** The legacy start value: 50, or [min, max] for a range with no value (legacy drew no handles). */
export const seedValue = (
  props: DefaultSliderProps | RangeSliderProps,
  min: number,
  max: number,
): number | number[] => {
  if (isRangeProps(props)) {
    return props.value?.length ? [...props.value] : [min, max];
  }
  return props.value ?? DEFAULT_VALUE;
};

export const valueKey = (value: number | readonly number[]): string =>
  typeof value === 'number' ? String(value) : value.join(',');

export const toArray = (value: number | readonly number[]): number[] =>
  typeof value === 'number' ? [value] : [...value];

export const toNumber = (value: number | readonly number[]): number =>
  typeof value === 'number' ? value : value[0];

/** thick keeps the heavier track: Nucleon md (6 px); a plain slider is sm (4 px). */
export const sliderSize = (thick?: boolean): SliderSize =>
  thick ? 'md' : 'sm';

/** Nucleon's thumb diameter per size, which the value and mark rows centre on. */
export const THUMB_SIZE: Record<SliderSize, string> = {
  sm: '14px',
  md: '16px',
};

const TONE_BY_HUE: [RegExp, SliderTone][] = [
  [/\b(green|fern)\b/, 'success'],
  [/\b(red|mars)\b/, 'destructive'],
  [/\b(orange|yellow)\b/, 'warning'],
  [/\bcyan\b/, 'info'],
  [/\b(violet|purple|pink)\b/, 'ai'],
  [/\bblue\b/, 'primary'],
];

/** A custom colour ('green-600', or a token naming its hue) by its hue; undefined for any other. */
export const toneForColor = (color: string): SliderTone | undefined =>
  TONE_BY_HUE.find(([hue]) => hue.test(color.replace(/[-_]/g, ' ')))?.[1];

/**
 * One tone per stretch (the single value's fill is stretch 0), as legacy coloured its sections.
 * Returns the colours no tone matched too, so the adapter can warn about them.
 */
export const toTones = (
  colorMap: ColorMap | undefined,
  stretches: number,
): { tones?: SliderTone[]; unmatched: string[] } => {
  if (!colorMap) {
    return { unmatched: [] };
  }
  const unmatched: string[] = [];
  const tones = Array.from({ length: stretches }, (_, index) => {
    const color = colorMap[index];
    if (!color) {
      return 'primary';
    }
    const tone = toneForColor(color);
    if (!tone) {
      unmatched.push(color);
    }
    return tone ?? 'primary';
  });
  return { tones, unmatched };
};

export type PlacedMark = {
  key: string;
  label: ReactNode;
  style?: MarkObj['style'];
  /** 0 at min, 1 at max; a key outside the range sits on the nearest end. */
  at: number;
};

export const placeMarks = (
  marks: SliderMarks,
  min: number,
  max: number,
): PlacedMark[] =>
  Object.entries(marks).map(([key, mark]) => {
    const fraction = max === min ? 0 : (Number(key) - min) / (max - min);
    return {
      key,
      label: isMarksObjType(mark) ? mark.label : mark,
      style: isMarksObjType(mark) ? mark.style : undefined,
      at: Math.min(1, Math.max(0, fraction)),
    };
  });

export const fractionOf = (value: number, min: number, max: number): number =>
  max === min ? 0 : (value - min) / (max - min);

/** A tipFormatter result screen readers can read as the thumb's value; undefined for a node. */
export const toValueText = (formatted: ReactNode): string | undefined =>
  typeof formatted === 'string' || typeof formatted === 'number'
    ? String(formatted)
    : undefined;

export const MAPPING: {
  was: string;
  now: string;
  change: Change;
  note: string;
}[] = [
  {
    was: 'type="allocation"',
    now: 'the legacy AllocationSlider in LegacyDesignScope',
    change: 'legacy',
    note: 'Consumer nodes go back to the outer design; onAllocationChange returns the original name / tabLetter.',
  },
  {
    was: 'inverted (one or two thumbs) / reverse',
    now: 'the legacy slider in LegacyDesignScope',
    change: 'legacy',
    note: 'Nucleon fills only from min or between thumbs, left to right.',
  },
  {
    was: 'value (internal state re-synced from it, 50 by default)',
    now: 'Slider value, controlled by the adapter',
    change: 'same',
    note: 'A slider whose parent only listens to onAfterChange still moves while dragging.',
  },
  {
    was: 'range + number[]',
    now: 'an array value',
    change: 'same',
    note: 'Thumbs never cross; an empty range starts at [min, max].',
  },
  {
    was: 'onChange / onAfterChange',
    now: 'onValueChange / onValueCommitted',
    change: 'renamed',
    note: 'Plain number / number[] values, as before.',
  },
  {
    was: 'label',
    now: 'label',
    change: 'same',
    note: 'Names every thumb.',
  },
  {
    was: 'description (above the track)',
    now: 'a Nucleon Description under the slider',
    change: 'changed',
    note: "Referenced by the slider's aria-describedby.",
  },
  {
    was: 'thick',
    now: "size 'md' (otherwise 'sm')",
    change: 'renamed',
    note: '',
  },
  {
    was: 'tipFormatter unset / false',
    now: 'hasThumbValues / none',
    change: 'renamed',
    note: 'Nucleon formats the number with Intl.',
  },
  {
    was: 'tipFormatter function',
    now: "a row of the formatter's nodes under the thumbs",
    change: 'changed',
    note: "Placed and set as Nucleon's thumb values; a string or number result is also the aria-valuetext.",
  },
  {
    was: 'marks',
    now: 'a muted row of labels under the slider',
    change: 'changed',
    note: 'End marks align to the track ends; a key outside the range sits on the nearest end.',
  },
  {
    was: 'tracksColorMap',
    now: 'tones, by hue',
    change: 'changed',
    note: 'green/fern success, red/mars destructive, orange/yellow warning, cyan info, violet/purple/pink ai, blue primary; others primary with a warning.',
  },
  {
    was: 'default fill (success green, ordered colours for 3+ thumbs)',
    now: 'primary',
    change: 'changed',
    note: '',
  },
  {
    was: 'disabled',
    now: 'isDisabled',
    change: 'renamed',
    note: '',
  },
  {
    was: 'min / max / step',
    now: 'min / max / step',
    change: 'same',
    note: '',
  },
  {
    was: 'dots',
    now: '—',
    change: 'dropped',
    note: 'Warns once; the thumbs still snap to the steps.',
  },
  {
    was: 'autoFocus',
    now: '—',
    change: 'same',
    note: 'Legacy declared it but never used it.',
  },
  {
    was: 'test ids ds-slider-handle / -bar / -section / -line / -details / -marks',
    now: 'data-slot slider, slider-thumb, slider-track, slider-indicator / slider-segment',
    change: 'changed',
    note: 'The root has the ds-slider class; marks are ds-slider-marks, thumb values ds-slider-values.',
  },
];
