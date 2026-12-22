import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import type { IconProps } from './Icon.types';
import LegacyIcon from './LegacyIcon';
import { NucleonIcon } from './NucleonIcon/NucleonIcon';

const Icon = forwardRef<HTMLDivElement, IconProps>((props, ref) =>
  useDesign() === 'nucleon' ? (
    <NucleonIcon {...props} ref={ref} />
  ) : (
    <LegacyIcon {...props} ref={ref} />
  ),
);

Icon.displayName = 'Icon';

export default Icon;
