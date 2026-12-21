import React from 'react';

import { useDesign } from '@synerise/ds-core';

import { RadioButton } from './components';
import NucleonRadioButton from './NucleonRadio/NucleonRadioButton';
import type { RadioButtonProps } from './Radio.types';

/** `Radio.Button`: the legacy segmented button, kept legacy under `design="nucleon"` too. */
export const RadioButtonSwitch = (props: RadioButtonProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonRadioButton {...props} />
  ) : (
    <RadioButton {...props} />
  );
