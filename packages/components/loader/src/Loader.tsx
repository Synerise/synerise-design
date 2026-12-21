import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import LegacyLoader from './LegacyLoader';
import type { LoaderProps } from './Loader.types';
import NucleonLoader from './NucleonLoader/NucleonLoader';

/**
 * Renders the legacy loader, or its Nucleon adapter under `DSProvider design="nucleon"`.
 * Only the adapter takes a ref and rest props: the legacy loader never had them.
 */
const Loader = forwardRef<HTMLDivElement, LoaderProps>((props, ref) =>
  useDesign() === 'nucleon' ? (
    <NucleonLoader {...props} ref={ref} />
  ) : (
    <LegacyLoader {...props} />
  ),
);

Loader.displayName = 'Loader';

export default Loader;
