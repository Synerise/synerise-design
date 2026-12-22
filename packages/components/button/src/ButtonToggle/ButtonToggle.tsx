import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import NucleonButtonToggle from '../NucleonButton/NucleonButtonToggle';
import type { ButtonToggleProps } from './ButtonToggle.types';
import LegacyButtonToggle from './LegacyButtonToggle';

/**
 * Design switch: the legacy toggle, or Nucleon's Toggle under `design="nucleon"`. The Nucleon
 * toggle takes the ref, so a Nucleon tooltip around it can anchor; the legacy one never took one.
 */
const ButtonToggle = forwardRef<HTMLButtonElement, ButtonToggleProps>(
  (props, ref) =>
    useDesign() === 'nucleon' ? (
      <NucleonButtonToggle {...props} ref={ref} />
    ) : (
      <LegacyButtonToggle {...props} />
    ),
);

ButtonToggle.displayName = 'ButtonToggle';

export default ButtonToggle;
