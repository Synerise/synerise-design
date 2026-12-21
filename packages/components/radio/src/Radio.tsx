import React from 'react';

import { useDesign } from '@synerise/ds-core';

import { RadioBase } from './components';
import LegacyRadioGroup from './LegacyRadioGroup';
import NucleonRadio from './NucleonRadio/NucleonRadio';
import NucleonRadioGroup from './NucleonRadio/NucleonRadioGroup';
import type { RadioGroupProps, RadioProps } from './Radio.types';
import { RadioButtonSwitch } from './RadioButtonSwitch';

const RadioSwitch = (props: RadioProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonRadio {...props} />
  ) : (
    <RadioBase {...props} />
  );

const RadioGroupSwitch = (props: RadioGroupProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonRadioGroup {...props} />
  ) : (
    <LegacyRadioGroup {...props} />
  );

/**
 * DS-native, antd-free radio. `Radio` (radio + label + description) with `Radio.Group` (single-select
 * context) and `Radio.Button` (segmented control) attached as static members. Under
 * `DSProvider design="nucleon"` the radio and the group render Nucleon; `Radio.Button` stays legacy.
 */
const Radio = Object.assign(RadioSwitch, {
  Group: RadioGroupSwitch,
  Button: RadioButtonSwitch,
});

export default Radio;
