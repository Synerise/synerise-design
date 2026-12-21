import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import LegacySwitch from './LegacySwitch';
import NucleonSwitch from './NucleonSwitch/NucleonSwitch';
import RawSwitch from './RawSwitch';
import type { Props } from './Switch.types';

export { RawSwitch };

/**
 * Renders the legacy switch, or its Nucleon adapter under `DSProvider design="nucleon"`. The ref
 * is the `div.ds-switch` root in both.
 */
export const Switch = forwardRef<HTMLDivElement, Props>((props, ref) =>
  useDesign() === 'nucleon' ? (
    <NucleonSwitch {...props} ref={ref} />
  ) : (
    <LegacySwitch {...props} ref={ref} />
  ),
);

Switch.displayName = 'Switch';

export default Switch;
