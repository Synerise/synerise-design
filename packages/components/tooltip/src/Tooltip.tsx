import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import LegacyTooltip from './LegacyTooltip';
import NucleonTooltip from './NucleonTooltip/NucleonTooltip';
import type { TooltipProps } from './Tooltip.types';

/**
 * Renders the legacy tooltip, or its Nucleon adapter under `DSProvider design="nucleon"`.
 * The ref is the trigger element in both.
 */
const Tooltip = forwardRef<HTMLElement, TooltipProps>((props, ref) =>
  useDesign() === 'nucleon' ? (
    <NucleonTooltip {...props} ref={ref} />
  ) : (
    <LegacyTooltip {...props} ref={ref} />
  ),
);

Tooltip.displayName = 'Tooltip';

export default Tooltip;
