import React, { useContext } from 'react';

import { useDesign } from '@synerise/ds-core';

import { RadioButton } from './components';
import NucleonRadioButton from './NucleonRadio/NucleonRadioButton';
import { NucleonRadioButtonGroupContext } from './NucleonRadio/NucleonRadioContext';
import NucleonRadioToggle from './NucleonRadio/NucleonRadioToggle';
import type { RadioButtonProps } from './Radio.types';

/**
 * `Radio.Button`: under `design="nucleon"` a segment Toggle inside a Nucleon button group, and the
 * legacy button anywhere else (alone, or in a group that mixes it with plain radios).
 */
export const RadioButtonSwitch = (props: RadioButtonProps) => {
  const design = useDesign();
  const inToggleGroup = useContext(NucleonRadioButtonGroupContext);
  if (design !== 'nucleon') {
    return <RadioButton {...props} />;
  }
  return inToggleGroup ? (
    <NucleonRadioToggle {...props} />
  ) : (
    <NucleonRadioButton {...props} />
  );
};
