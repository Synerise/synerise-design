import '@synerise/nucleon/Separator/styles';

import React from 'react';

import { useDesign } from '@synerise/ds-core';
import { Separator } from '@synerise/nucleon/Separator';

import LegacyButtonDivider from './LegacyButtonDivider';

/** Design switch: the legacy vertical divider, or Nucleon's vertical Separator. */
const ButtonDivider = () =>
  useDesign() === 'nucleon' ? (
    <Separator orientation="vertical" className="ds-button-divider" />
  ) : (
    <LegacyButtonDivider />
  );

export default ButtonDivider;
