import React from 'react';

import { useDesign } from '@synerise/ds-core';

import type { ButtonGroupProps } from './ButtonGroup.types';
import LegacyButtonGroup from './LegacyButtonGroup';
import NucleonButtonGroup from './NucleonButtonGroup/NucleonButtonGroup';

/** Design switch: the legacy group, or Nucleon's ToggleGroup / Actions under `design="nucleon"`. */
const ButtonGroup = (props: ButtonGroupProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonButtonGroup {...props} />
  ) : (
    <LegacyButtonGroup {...props} />
  );

export default ButtonGroup;
