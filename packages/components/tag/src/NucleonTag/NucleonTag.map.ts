import type { TagSize, TagTone, TagVariant } from '@synerise/nucleon/Tag';

import { type TagProps, TagShape } from '../Tag.types';

export type Change = 'same' | 'renamed' | 'changed' | 'dropped';

/** One decision the adapter took about a prop it was given. */
export type Note = { prop: string; change: Change; message: string };

type Rgb = { r: number; g: number; b: number };

/** The legacy props that decide what the tag looks like. */
export type LegacyLook = Pick<
  TagProps,
  'shape' | 'color' | 'textColor' | 'removable'
>;

export type MappedLook = {
  size: TagSize;
  isSquare: boolean;
  variant: TagVariant;
  tone: TagTone;
  /** The ✕ shows only on the shapes that had one. */
  canRemove: boolean;
  notes: Note[];
};

const SMALL_SHAPES: TagShape[] = [
  TagShape.MEDIUM_ROUND,
  TagShape.SMALL_ROUND,
  TagShape.SMALL_SQUARE,
];

const STATUS_SHAPES: TagShape[] = [
  TagShape.STATUS_NEUTRAL,
  TagShape.STATUS_SUCCESS,
  TagShape.STATUS_ERROR,
  TagShape.STATUS_WARNING,
];

const STATUS_TONES: Partial<Record<TagShape, TagTone>> = {
  [TagShape.STATUS_SUCCESS]: 'success',
  [TagShape.STATUS_ERROR]: 'destructive',
  [TagShape.STATUS_WARNING]: 'warning',
};

/**
 * The hue of each Nucleon tone's light colour. `ai` is left out (it means "the model made this"),
 * and `profile` shares `info`'s blue.
 */
const TONE_HUES: [TagTone, number][] = [
  ['destructive', 3],
  ['attribute', 23],
  ['warning', 40],
  ['success', 141],
  ['event', 177],
  ['info', 217],
  ['item', 238],
  ['segment', 333],
];

/** Below this saturation a colour reads as grey. */
const GREY_SATURATION = 0.15;
/** Above this luminance a fill is light: it had dark text, so it is a soft tag. */
const LIGHT_LUMINANCE = 0.6;
const MAX_VAR_DEPTH = 4;

const VAR_PATTERN = /^var\(\s*(--[\w-]+)\s*(?:,\s*(.+))?\)$/;
const RGB_PATTERN = /^rgba?\(([^)]+)\)$/;

const parseHex = (hex: string): (Rgb & { a: number }) | undefined => {
  const digits = hex.slice(1);
  if (!/^[0-9a-f]+$/i.test(digits) || ![3, 4, 6, 8].includes(digits.length)) {
    return undefined;
  }
  const full =
    digits.length <= 4
      ? digits
          .split('')
          .map((digit) => digit + digit)
          .join('')
      : digits;
  const channel = (index: number) =>
    Number.parseInt(full.slice(index * 2, index * 2 + 2), 16);
  return {
    r: channel(0),
    g: channel(1),
    b: channel(2),
    a: full.length === 8 ? channel(3) / 255 : 1,
  };
};

const parseRgbFunction = (args: string): (Rgb & { a: number }) | undefined => {
  const parts = args
    .split(/[\s,/]+/)
    .filter(Boolean)
    .map((part) =>
      part.endsWith('%')
        ? Number.parseFloat(part) / 100
        : Number.parseFloat(part),
    );
  if (parts.length < 3 || parts.some(Number.isNaN)) {
    return undefined;
  }
  const [r, g, b, a = 1] = parts;
  return { r, g, b, a };
};

/** A translucent fill is seen over the page, so it is blended with white. */
const overWhite = ({ r, g, b, a }: Rgb & { a: number }): Rgb => ({
  r: r * a + 255 * (1 - a),
  g: g * a + 255 * (1 - a),
  b: b * a + 255 * (1 - a),
});

/**
 * The colour a legacy `color` string paints: a hex, an rgb() / rgba(), or a `var(--ds-*)` read
 * from the theme's resolved tokens (its fallback when the token is unknown). Anything else, such
 * as a named colour, is unreadable.
 */
export const parseColor = (
  value: string,
  tokens: Record<string, string>,
  depth = 0,
): Rgb | undefined => {
  const color = value.trim();
  const variable = VAR_PATTERN.exec(color);
  if (variable) {
    const [, name, fallback] = variable;
    const resolved = tokens[name] ?? fallback;
    return resolved !== undefined && depth < MAX_VAR_DEPTH
      ? parseColor(resolved, tokens, depth + 1)
      : undefined;
  }
  if (color.startsWith('#')) {
    const hex = parseHex(color);
    return hex && overWhite(hex);
  }
  const rgb = RGB_PATTERN.exec(color);
  if (rgb) {
    const parsed = parseRgbFunction(rgb[1]);
    return parsed && overWhite(parsed);
  }
  return undefined;
};

const toHueAndSaturation = ({ r, g, b }: Rgb) => {
  const [red, green, blue] = [r / 255, g / 255, b / 255];
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const chroma = max - min;
  const lightness = (max + min) / 2;
  if (chroma === 0) {
    return { hue: 0, saturation: 0 };
  }
  const saturation = chroma / (1 - Math.abs(2 * lightness - 1));
  let hue: number;
  if (max === red) {
    hue = ((green - blue) / chroma) % 6;
  } else if (max === green) {
    hue = (blue - red) / chroma + 2;
  } else {
    hue = (red - green) / chroma + 4;
  }
  return { hue: (hue * 60 + 360) % 360, saturation };
};

const relativeLuminance = ({ r, g, b }: Rgb) => {
  const linear = (channel: number) => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b);
};

const hueDistance = (first: number, second: number) => {
  const distance = Math.abs(first - second) % 360;
  return Math.min(distance, 360 - distance);
};

/** The Nucleon tone whose hue is nearest; a grey is neutral. */
export const toneForColor = (rgb: Rgb): TagTone => {
  const { hue, saturation } = toHueAndSaturation(rgb);
  if (saturation < GREY_SATURATION) {
    return 'neutral';
  }
  return TONE_HUES.reduce((nearest, candidate) =>
    hueDistance(candidate[1], hue) < hueDistance(nearest[1], hue)
      ? candidate
      : nearest,
  )[0];
};

/** A light fill had dark text on it: soft. A strong one had white text: solid. */
export const variantForColor = (rgb: Rgb): TagVariant =>
  relativeLuminance(rgb) > LIGHT_LUMINANCE ? 'soft' : 'solid';

const sizeForShape = (shape: TagShape): TagSize =>
  SMALL_SHAPES.includes(shape) || STATUS_SHAPES.includes(shape) ? 'sm' : 'md';

export const mapTagLook = (
  { shape = TagShape.DEFAULT_SQUARE, color, textColor, removable }: LegacyLook,
  tokens: Record<string, string>,
): MappedLook => {
  const notes: Note[] = [];
  if (textColor !== undefined) {
    notes.push({
      prop: 'textColor',
      change: 'dropped',
      message: "A Nucleon tag's text colour is its tone's pair.",
    });
  }

  const rgb = color === undefined ? undefined : parseColor(color, tokens);
  if (color !== undefined && rgb === undefined) {
    notes.push({
      prop: 'color',
      change: 'changed',
      message: `"${color}" can't be read as a colour; the tag is neutral.`,
    });
  }
  const isStatus = STATUS_SHAPES.includes(shape);
  const statusTone = STATUS_TONES[shape];
  const colorTone = rgb ? toneForColor(rgb) : 'neutral';

  return {
    size: sizeForShape(shape),
    isSquare:
      shape === TagShape.SINGLE_CHARACTER_ROUND ||
      shape === TagShape.SINGLE_CHARACTER_SQUARE,
    variant: isStatus ? 'outline' : rgb ? variantForColor(rgb) : 'soft',
    tone: statusTone ?? colorTone,
    canRemove:
      Boolean(removable) &&
      (shape === TagShape.DEFAULT_ROUND || shape === TagShape.DEFAULT_SQUARE),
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
    was: 'shape DEFAULT_ROUND / DEFAULT_SQUARE',
    now: 'size="md"',
    change: 'changed',
    note: "One radius, Nucleon's md.",
  },
  {
    was: 'shape MEDIUM_ROUND / SMALL_ROUND / SMALL_SQUARE',
    now: 'size="sm"',
    change: 'changed',
    note: '20 px; the text as written, not uppercase.',
  },
  {
    was: 'shape SINGLE_CHARACTER_ROUND / _SQUARE',
    now: 'isSquare',
    change: 'renamed',
    note: '',
  },
  {
    was: 'shape STATUS_SUCCESS / _ERROR / _WARNING / _NEUTRAL',
    now: 'variant="outline", tone success / destructive / warning / neutral, size="sm"',
    change: 'changed',
    note: 'STATUS_NEUTRAL takes its tone from color.',
  },
  {
    was: 'color',
    now: 'tone (nearest hue) + variant soft / solid (by lightness)',
    change: 'changed',
    note: 'A var(--ds-*) is read from the theme. A grey is neutral; an unreadable colour is neutral with a warning.',
  },
  {
    was: 'textColor',
    now: '—',
    change: 'dropped',
    note: "The tone's own text colour.",
  },
  {
    was: 'asPill, the hover fill',
    now: '—',
    change: 'same',
    note: 'A Nucleon tag has no hover.',
  },
  {
    was: 'removable + onRemove(id)',
    now: 'onRemove: the ✕, always shown',
    change: 'changed',
    note: 'Only on DEFAULT_* shapes; it keeps data-testid="remove-btn".',
  },
  {
    was: 'texts.deleteTooltip',
    now: 'removeLabel',
    change: 'changed',
    note: "The ✕'s accessible name; no tooltip.",
  },
  {
    was: 'prefixel / suffixel / image',
    now: 'in the label row',
    change: 'changed',
    note: 'Icons at 16 px through toNucleonIcon, images at 16 px, text as text.',
  },
  {
    was: 'tooltipProps',
    now: 'Tooltip with the title',
    change: 'changed',
    note: 'Other tooltip props are dropped.',
  },
  {
    was: 'disabled',
    now: 'isDisabled',
    change: 'renamed',
    note: 'The ✕ is disabled; onClick still fires.',
  },
  {
    was: 'div root',
    now: '<span class="ds-tag">',
    change: 'changed',
    note: 'className, style, data-testid and rest props on it; the 4 px margin stays.',
  },
  {
    was: 'dashed',
    now: '—',
    change: 'same',
    note: 'A no-op in both designs.',
  },
];
