import React from 'react';

import { useDesign } from '@synerise/ds-core';

import LegacySlider from './LegacySlider';
import NucleonSlider from './NucleonSlider/NucleonSlider';
import type { SliderProps } from './Slider.types';

const Slider = (props: SliderProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonSlider {...props} />
  ) : (
    <LegacySlider {...props} />
  );

export default Slider;
