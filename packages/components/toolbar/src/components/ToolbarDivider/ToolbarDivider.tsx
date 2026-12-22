import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import { NucleonToolbarDivider } from '../../NucleonToolbar/NucleonToolbarDivider';
import type { ToolbarDividerProps } from '../../Toolbar.types';
import { LegacyToolbarDivider } from './LegacyToolbarDivider';

/** Only the Nucleon adapter takes the ref. */
export const ToolbarDivider = forwardRef<HTMLDivElement, ToolbarDividerProps>(
  (props, ref) =>
    useDesign() === 'nucleon' ? (
      <NucleonToolbarDivider {...props} ref={ref} />
    ) : (
      <LegacyToolbarDivider {...props} />
    ),
);
ToolbarDivider.displayName = 'ToolbarDivider';
