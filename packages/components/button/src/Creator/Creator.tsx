import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import NucleonCreator from '../NucleonButton/NucleonCreator';
import type { CreatorProps } from './Creator.types';
import LegacyCreator from './LegacyCreator';

/** Design switch: the legacy Creator, or Nucleon's SlotButton under `design="nucleon"`. */
const Creator = forwardRef<HTMLButtonElement, CreatorProps>((props, ref) =>
  useDesign() === 'nucleon' ? (
    <NucleonCreator {...props} ref={ref} />
  ) : (
    <LegacyCreator {...props} ref={ref} />
  ),
);

Creator.displayName = 'Creator';

export default Creator;
