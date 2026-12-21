import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import type { BadgeProps } from './Badge.types';
import LegacyBadge from './LegacyBadge';
import NucleonBadge from './NucleonBadge/NucleonBadge';

/**
 * Renders the legacy badge, or its Nucleon adapter under `DSProvider design="nucleon"`.
 * Only the adapter takes a ref: the legacy badge never had one.
 */
const Badge = forwardRef<HTMLSpanElement, BadgeProps>((props, ref) =>
  useDesign() === 'nucleon' ? (
    <NucleonBadge {...props} ref={ref} />
  ) : (
    <LegacyBadge {...props} />
  ),
);

Badge.displayName = 'Badge';

export default Badge;
