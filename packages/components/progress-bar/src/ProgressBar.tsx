import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import LegacyProgressBar from './LegacyProgressBar';
import NucleonProgressBar from './NucleonProgressBar/NucleonProgressBar';
import type { ProgressProps } from './ProgressBar.types';

/**
 * Renders the legacy progress bar, or its Nucleon adapter under `DSProvider design="nucleon"`.
 * Only the adapter takes a ref: the legacy bar never had one.
 */
const ProgressBar = forwardRef<HTMLDivElement, ProgressProps>((props, ref) =>
  useDesign() === 'nucleon' ? (
    <NucleonProgressBar {...props} ref={ref} />
  ) : (
    <LegacyProgressBar {...props} />
  ),
);

ProgressBar.displayName = 'ProgressBar';

export default ProgressBar;
