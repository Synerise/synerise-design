import type { TextSize as NucleonTextSize } from '@synerise/nucleon/Text';

import type { TextSize } from '../LegacyText';
import type { Props as TitleProps } from '../Title.types';

export type TitleLevel = TitleProps['level'];
export type HeadingTag = 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
export type TitleLook = { size: NucleonTextSize; tag: HeadingTag };

/** Every legacy Text / Paragraph size has an exact Nucleon step (14 / 13 / 11 px). */
export const TEXT_SIZES: Record<TextSize, NucleonTextSize> = {
  medium: 'base',
  small: 'sm',
  xsmall: 'xs',
};

/**
 * The element stays the level's heading (level 7 was an h6); the size goes to the nearest step:
 * 24 → 2xl, 21 → xl, 18 → xl (nearer by ratio, and above level 4), 16 → lg, 14 → base,
 * 13 → sm, 10 → xs.
 */
export const TITLE_LEVELS: Record<TitleLevel, TitleLook> = {
  1: { size: '2xl', tag: 'h1' },
  2: { size: 'xl', tag: 'h2' },
  3: { size: 'xl', tag: 'h3' },
  4: { size: 'lg', tag: 'h4' },
  5: { size: 'base', tag: 'h5' },
  6: { size: 'sm', tag: 'h6' },
  7: { size: 'xs', tag: 'h6' },
};

export const mapTextSize = (size: TextSize | undefined): NucleonTextSize =>
  TEXT_SIZES[size ?? 'medium'] ?? TEXT_SIZES.medium;

/** An out-of-range level (cast at a call site) renders as level 1, where legacy would throw. */
export const mapTitleLevel = (level: TitleLevel | undefined): TitleLook =>
  TITLE_LEVELS[level ?? 1] ?? TITLE_LEVELS[1];

/** What the adapter does with each legacy prop, for the docs and the map spec. */
export const MAPPING = {
  Text: {
    size: 'size: medium → base, small → sm, xsmall → xs',
    strong: 'weight="medium" (500, as legacy)',
    colour: 'tone="inherit": legacy Text set no colour of its own',
    ellipsis:
      'isTruncated, plus ds-tooltip with ellipsis.tooltip while cut off',
    'className / style / data-*': 'on the Text root (span.ds-text)',
  },
  Title: {
    level: 'render={<hN />} (level 7 on an h6) and size, see TITLE_LEVELS',
    weight: 'weight="medium" (500, as legacy)',
    colour: 'tone="default" (legacy base text colour)',
    withoutMargin:
      'margin-block-end 0.5em unless set, as legacy (call-site layout)',
    ellipsis:
      'isTruncated, plus ds-tooltip with ellipsis.tooltip while cut off',
    'className / style / HTML attributes': 'on the heading (h*.ds-title)',
  },
  Paragraph: {
    size: 'size: medium → base, small → sm, xsmall → xs',
    colour: 'tone="inherit"',
    element: 'a block span.ds-paragraph, as legacy',
  },
  'Description / ErrorText / Label':
    'unchanged styled components in both designs',
  macro: 'unchanged CSS snippets in both designs',
} as const;
