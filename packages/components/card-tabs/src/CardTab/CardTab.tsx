import React from 'react';

import { useDesign } from '@synerise/ds-core';

import { NucleonCardTab } from '../NucleonCardTabs/NucleonCardTab';
import type { CardTabProps } from './CardTab.types';
import LegacyCardTab from './LegacyCardTab';

const CardTab = <IdType extends string | number>(
  props: CardTabProps<IdType>,
) =>
  useDesign() === 'nucleon' ? (
    <NucleonCardTab {...props} />
  ) : (
    <LegacyCardTab {...props} />
  );

export default CardTab;
