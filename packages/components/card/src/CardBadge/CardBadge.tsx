import React from 'react';

import { useDesign } from '@synerise/ds-core';

import { NucleonCardBadge } from '../NucleonCard/NucleonCardBadge';
import type { CardBadgeProps } from './CardBadge.types';
import LegacyCardBadge from './LegacyCardBadge';

const CardBadge = (props: CardBadgeProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonCardBadge {...props} />
  ) : (
    <LegacyCardBadge {...props} />
  );

export default CardBadge;
