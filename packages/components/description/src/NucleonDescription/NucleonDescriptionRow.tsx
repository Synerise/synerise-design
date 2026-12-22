import React, { type ReactNode } from 'react';
import { useIntl } from 'react-intl';

import { toNucleonGlyph } from '@synerise/ds-core';
import {
  PropertyList,
  type PropertyListLabels,
  type PropertyListRow,
} from '@synerise/nucleon/PropertyList';
import '@synerise/nucleon/PropertyList/styles';

import { RowValue, ValueWrapper } from '../Row/DescriptionRow.styles';
import type { DescriptionRowProps } from '../Row/DescriptionRow.types';
import { DEFAULT_LAYOUT, toLabels } from './NucleonDescription.map';
import { useNucleonDescription } from './NucleonDescriptionContext';

// The legacy value parts' static classes, so selectors built on the deep-imported styled parts
// still find the value. No styles come with them.
const VALUE_CLASS_NAME = [
  'ds-description-value',
  String(ValueWrapper).slice(1),
  String(RowValue).slice(1),
].join(' ');

const isEmpty = (node: ReactNode) =>
  node === undefined || node === null || node === false || node === '';

/** One DescriptionRow's props as a PropertyList row, its parts keeping the legacy class hooks. */
export const toPropertyListRow = (
  {
    label,
    labelIcon,
    value,
    prefixEl,
    suffixEl,
    copyValue,
    starType,
  }: DescriptionRowProps,
  id?: string | number,
): PropertyListRow => {
  const glyph = labelIcon ? toNucleonGlyph(labelIcon) : undefined;
  const iconNode = glyph ? null : labelIcon;
  return {
    label: isEmpty(label) ? (
      iconNode
    ) : (
      <span className="ds-description-label">
        {iconNode}
        {label}
      </span>
    ),
    value: isEmpty(value) ? undefined : (
      <span className={VALUE_CLASS_NAME}>{value}</span>
    ),
    ...(glyph && { icon: glyph }),
    ...(!isEmpty(prefixEl) && {
      prefix: <span className="ds-description-prefix">{prefixEl}</span>,
    }),
    ...(!isEmpty(suffixEl) && {
      suffix: <span className="ds-description-suffix">{suffixEl}</span>,
    }),
    ...(typeof copyValue === 'string' && { copyValue }),
    ...(starType !== undefined && { isStarred: starType === 'active' }),
    ...(id !== undefined && { id }),
  };
};

/** The copy labels in the DS's words, for a list whose rows set no texts. */
export const useDefaultLabels = (): PropertyListLabels => {
  const { formatMessage } = useIntl();
  return {
    copy: formatMessage({
      id: 'DS.DESCRIPTION.COPY-VALUE',
      defaultMessage: 'Copy value',
    }),
    copied: formatMessage({
      id: 'DS.DESCRIPTION.COPIED',
      defaultMessage: 'Copied',
    }),
  };
};

/**
 * A row its Description could not read (inside an app component), or a row on its own: a
 * one-row PropertyList with the list's layout.
 */
const NucleonDescriptionRow = (props: DescriptionRowProps) => {
  const description = useNucleonDescription();
  const fallbackLabels = useDefaultLabels();
  const { variant, ratio, size, style } = description?.layout ?? DEFAULT_LAYOUT;
  return (
    <PropertyList
      items={[toPropertyListRow(props)]}
      variant={variant}
      ratio={ratio}
      size={size}
      style={style}
      labels={toLabels(
        props.texts,
        description?.defaultLabels ?? fallbackLabels,
      )}
    />
  );
};

export default NucleonDescriptionRow;
