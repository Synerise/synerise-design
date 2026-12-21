import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import LegacyBadgeWithLabel, {
  type BadgeWithLabelProps,
} from './LegacyBadgeWithLabel';
import NucleonBadgeWithLabel from './NucleonBadge/NucleonBadgeWithLabel';

export type { BadgeWithLabelProps };

/**
 * Renders the legacy dot + label, or its Nucleon adapter under `DSProvider design="nucleon"`.
 * Only the adapter takes a ref.
 */
const BadgeWithLabel = forwardRef<HTMLSpanElement, BadgeWithLabelProps>(
  (props, ref) =>
    useDesign() === 'nucleon' ? (
      <NucleonBadgeWithLabel {...props} ref={ref} />
    ) : (
      <LegacyBadgeWithLabel {...props} />
    ),
);

BadgeWithLabel.displayName = 'BadgeWithLabel';

export default BadgeWithLabel;
