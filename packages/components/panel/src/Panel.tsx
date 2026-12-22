import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import LegacyPanel from './LegacyPanel';
import NucleonPanel from './NucleonPanel/NucleonPanel';
import type { PanelProps } from './Panel.types';

const Panel = forwardRef<HTMLDivElement, PanelProps>((props, ref) =>
  useDesign() === 'nucleon' ? (
    <NucleonPanel ref={ref} {...props} />
  ) : (
    <LegacyPanel ref={ref} {...props} />
  ),
);

export default Panel;
