import type { CSSProperties } from 'react';

import type {
  PropertyListLabels,
  PropertyListRatio,
  PropertyListSize,
  PropertyListVariant,
} from '@synerise/nucleon/PropertyList';

import type { DescriptionRatio, DescriptionType } from '../Description.types';
import type { RowTexts } from '../Row/DescriptionRow.types';

/** The layout props one PropertyList takes, the same for the whole list or for each row of it. */
export type ListLayout = {
  variant: PropertyListVariant;
  ratio: PropertyListRatio;
  size: PropertyListSize;
  style?: CSSProperties;
};

export const VARIANTS: Record<DescriptionType, PropertyListVariant> = {
  table: 'table',
  inline: 'inline',
  corner: 'between',
  // In the type but never styled: legacy drew it inline.
  'numbered-list': 'inline',
};

// Nucleon has no 40-60. The call site chose that split, and the table's rows follow its grid.
const FORTY_SIXTY: CSSProperties = {
  gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 3fr)',
};

export const toListLayout = (
  type: DescriptionType | undefined,
  ratio: DescriptionRatio | undefined,
  isSingleRow: boolean,
): ListLayout => {
  const variant = (type && VARIANTS[type]) ?? 'inline';
  const isFortySixty = variant === 'table' && ratio === '40-60';
  return {
    variant,
    ratio: ratio === '25-75' ? '25-75' : '50-50',
    // Legacy dropped the rows' padding when the list held one child.
    size: isSingleRow ? 'sm' : 'md',
    ...(isFortySixty && { style: FORTY_SIXTY }),
  };
};

export const DEFAULT_LAYOUT: ListLayout = toListLayout('table', '50-50', false);

export const toLabels = (
  texts: RowTexts | undefined,
  defaults: PropertyListLabels,
): PropertyListLabels => ({
  copy: texts?.copyTooltip ?? defaults.copy,
  copied: texts?.copiedTooltip ?? defaults.copied,
});

/** Every legacy prop and what the adapter does with it; the decisions are on the batch-6 page. */
export const MAPPING = {
  Description: {
    type: 'variant: table → table, inline → inline, corner → between, numbered-list → inline',
    ratio:
      'table only: 50-50 and 25-75 as they are; 40-60 → grid-template-columns 2fr 3fr',
    children:
      'all DescriptionRow (Fragments flattened) → one PropertyList; otherwise a PropertyList per row',
    'single-row': 'one child → size sm, else md',
  },
  DescriptionRow: {
    label: 'label, in span.ds-description-label',
    labelIcon:
      'icon through toNucleonGlyph; another node stays before the label',
    value:
      'value, in span.ds-description-value with the ValueWrapper and RowValue static classes; empty → Nucleon’s “–”',
    prefixEl: 'prefix, in span.ds-description-prefix',
    suffixEl: 'suffix, in span.ds-description-suffix',
    copyValue: 'copyValue (the value becomes the copy button)',
    texts: 'labels { copy, copied }, else DS.DESCRIPTION.COPY-VALUE / COPIED',
    starType: 'isStarred: active → true, inactive → false',
  },
  DescriptionCopyable: 'legacy in both designs (deprecated, unused)',
} as const;
