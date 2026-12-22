import React from 'react';

import { useDesign } from '@synerise/ds-core';

import type { CardSelectProps } from './CardSelect.types';
import LegacyCardSelect from './LegacyCardSelect';
import NucleonCardSelect from './NucleonCardSelect/NucleonCardSelect';

const CardSelect = (props: CardSelectProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonCardSelect {...props} />
  ) : (
    <LegacyCardSelect {...props} />
  );

export default CardSelect;
