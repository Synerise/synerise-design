import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import { NucleonToolbarGroup } from '../../NucleonToolbar/NucleonToolbarGroup';
import type { ToolbarGroupProps } from '../../Toolbar.types';
import { LegacyToolbarGroup } from './LegacyToolbarGroup';

/** Only the Nucleon adapter takes the ref. */
export const ToolbarGroup = forwardRef<HTMLDivElement, ToolbarGroupProps>(
  (props, ref) =>
    useDesign() === 'nucleon' ? (
      <NucleonToolbarGroup {...props} ref={ref} />
    ) : (
      <LegacyToolbarGroup {...props} />
    ),
);
ToolbarGroup.displayName = 'ToolbarGroup';
