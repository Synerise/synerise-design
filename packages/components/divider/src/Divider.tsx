import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import type { DividerProps } from './Divider.types';
import LegacyDivider from './LegacyDivider';
import NucleonDivider from './NucleonDivider/NucleonDivider';

/**
 * Renders the legacy divider, or its Nucleon adapter under `DSProvider design="nucleon"`.
 * Only the adapter takes a ref: the legacy divider never had one.
 */
const Divider = forwardRef<HTMLDivElement, DividerProps>((props, ref) =>
  useDesign() === 'nucleon' ? (
    <NucleonDivider {...props} ref={ref} />
  ) : (
    <LegacyDivider {...props} />
  ),
);

Divider.displayName = 'Divider';

export default Divider;
