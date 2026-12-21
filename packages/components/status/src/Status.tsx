import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import LegacyStatus from './LegacyStatus';
import NucleonStatus from './NucleonStatus/NucleonStatus';
import type { StatusProps } from './Status.types';

/** Renders the legacy status pill, or its Nucleon adapter under `DSProvider design="nucleon"`. */
const Status = forwardRef<HTMLDivElement, StatusProps>((props, ref) =>
  useDesign() === 'nucleon' ? (
    <NucleonStatus {...props} ref={ref} />
  ) : (
    <LegacyStatus {...props} ref={ref} />
  ),
);

Status.displayName = 'Status';

export default Status;
