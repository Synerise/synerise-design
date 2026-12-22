import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import type { EstimationProps } from './Estimation.types';
import LegacyEstimation from './LegacyEstimation';
import NucleonEstimation from './NucleonEstimation/NucleonEstimation';

// The legacy estimation exposes no ref; the ref reaches the root under design="nucleon" only.
const Estimation = forwardRef<HTMLDivElement, EstimationProps>((props, ref) =>
  useDesign() === 'nucleon' ? (
    <NucleonEstimation {...props} ref={ref} />
  ) : (
    <LegacyEstimation {...props} />
  ),
);

Estimation.displayName = 'Estimation';

export default Estimation;
