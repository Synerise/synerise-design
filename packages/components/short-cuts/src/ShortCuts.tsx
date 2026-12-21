import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import LegacyShortCuts from './LegacyShortCuts';
import NucleonShortCuts from './NucleonShortCuts/NucleonShortCuts';
import type { ShortCutsProps } from './ShortCuts.types';

/**
 * Renders the legacy key cap, or its Nucleon adapter under `DSProvider design="nucleon"`.
 * Only the adapter takes a ref: the legacy cap never had one.
 */
const ShortCuts = forwardRef<HTMLElement, ShortCutsProps>((props, ref) =>
  useDesign() === 'nucleon' ? (
    <NucleonShortCuts {...props} ref={ref} />
  ) : (
    <LegacyShortCuts {...props} />
  ),
);

ShortCuts.displayName = 'ShortCuts';

export default ShortCuts;
