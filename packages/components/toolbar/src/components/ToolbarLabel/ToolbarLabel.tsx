import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import { NucleonToolbarLabel } from '../../NucleonToolbar/NucleonToolbarLabel';
import type { ToolbarLabelProps } from '../../Toolbar.types';
import { LegacyToolbarLabel } from './LegacyToolbarLabel';

/** Only the Nucleon adapter takes the ref. */
export const ToolbarLabel = forwardRef<HTMLSpanElement, ToolbarLabelProps>(
  (props, ref) =>
    useDesign() === 'nucleon' ? (
      <NucleonToolbarLabel {...props} ref={ref} />
    ) : (
      <LegacyToolbarLabel {...props} />
    ),
);
ToolbarLabel.displayName = 'ToolbarLabel';
