import React from 'react';

import { useDesign } from '@synerise/ds-core';

import { NucleonCard } from '../NucleonCard/NucleonCard';
import type { CardProps } from './Card.types';
import LegacyCard from './LegacyCard';

const Card = (props: CardProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonCard {...props} />
  ) : (
    <LegacyCard {...props} />
  );

export default Card;
