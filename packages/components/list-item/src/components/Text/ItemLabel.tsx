import React, { type ComponentProps, forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import { NucleonItemLabel } from '../../NucleonListItem/NucleonItemLabel';
import { ItemLabel as LegacyItemLabel } from './LegacyItemLabel';

type ItemLabelProps = ComponentProps<typeof LegacyItemLabel>;

/** The row Text renders: the legacy one, or Nucleon's Item under `design="nucleon"`. */
export const ItemLabel = forwardRef<HTMLDivElement, ItemLabelProps>(
  (props, ref) =>
    useDesign() === 'nucleon' ? (
      <NucleonItemLabel {...props} ref={ref} />
    ) : (
      <LegacyItemLabel {...props} ref={ref} />
    ),
);
