import '@synerise/nucleon/Icon/styles';

import React from 'react';

import { toNucleonGlyph, toNucleonIcon } from '@synerise/ds-core';
import { Icon } from '@synerise/nucleon/Icon';

import type { CardBadgeProps } from '../CardBadge/CardBadge.types';
import { BADGE_TONE, OWNER, STATIC_CLASSES } from './NucleonCard.map';

/** The status reads from the glyph's tone; a node that is no glyph still shows, untoned. */
export const NucleonCardBadge = ({
  icon,
  status = 'default',
  ...props
}: CardBadgeProps) => {
  const glyph = toNucleonGlyph(icon);
  return (
    <span
      className={STATIC_CLASSES.badge}
      data-status={status}
      style={{ display: 'inline-flex' }}
      {...props}
    >
      {glyph ? (
        <Icon glyph={glyph} tone={BADGE_TONE[status]} />
      ) : (
        toNucleonIcon(icon, OWNER)
      )}
    </span>
  );
};
