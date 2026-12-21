import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import LegacyRawSwitch from './LegacyRawSwitch';
import NucleonRawSwitch from './NucleonSwitch/NucleonRawSwitch';
import type { RawSwitchProps } from './Switch.types';

/**
 * Renders the legacy toggle, or its Nucleon adapter under `DSProvider design="nucleon"`. Both are a
 * `<button role="switch">`, and the ref is that button.
 */
const RawSwitch = forwardRef<HTMLButtonElement, RawSwitchProps>((props, ref) =>
  useDesign() === 'nucleon' ? (
    <NucleonRawSwitch {...props} ref={ref} />
  ) : (
    <LegacyRawSwitch {...props} ref={ref} />
  ),
);

RawSwitch.displayName = 'RawSwitch';

export default RawSwitch;
