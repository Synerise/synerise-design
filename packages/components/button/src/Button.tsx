import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import type { ButtonProps } from './Button.types';
import LegacyButton from './LegacyButton';
import NucleonButton from './NucleonButton/NucleonButton';

/** Renders the legacy button, or its Nucleon adapter under `DSProvider design="nucleon"`. */
const Button = forwardRef<HTMLButtonElement, ButtonProps>((props, ref) =>
  useDesign() === 'nucleon' ? (
    <NucleonButton {...props} ref={ref} />
  ) : (
    <LegacyButton {...props} ref={ref} />
  ),
);

Button.displayName = 'Button';

export default Button;
