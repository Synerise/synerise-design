import React from 'react';

import { useDesign } from '@synerise/ds-core';

import NucleonCardSelectGroup from '../NucleonCardSelect/NucleonCardSelectGroup';
import type { CardSelectGroupProps } from './CardSelectGroup.types';
import LegacyCardSelectGroup from './LegacyCardSelectGroup';

const CardSelectGroup = (props: CardSelectGroupProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonCardSelectGroup {...props} />
  ) : (
    <LegacyCardSelectGroup {...props} />
  );

export default CardSelectGroup;
