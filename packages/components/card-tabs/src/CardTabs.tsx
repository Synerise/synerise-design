import React, { type ForwardedRef, forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import type { CardTabsProps } from './CardTabs.types';
import LegacyCardTabs from './LegacyCardTabs';
import { NucleonCardTabs } from './NucleonCardTabs/NucleonCardTabs';

const CardTabsSwitch = <IdType extends string | number>(
  props: CardTabsProps<IdType>,
  ref: ForwardedRef<HTMLDivElement>,
) =>
  useDesign() === 'nucleon' ? (
    <NucleonCardTabs {...props} ref={ref} />
  ) : (
    <LegacyCardTabs {...props} />
  );

const ForwardedCardTabs = forwardRef(CardTabsSwitch);
ForwardedCardTabs.displayName = 'CardTabs';

// The ref reaches the row under design="nucleon" only: the legacy row exposes none.
const CardTabs = ForwardedCardTabs as <IdType extends string | number>(
  props: CardTabsProps<IdType> & { ref?: ForwardedRef<HTMLDivElement> },
) => ReturnType<typeof CardTabsSwitch>;

export default CardTabs;
