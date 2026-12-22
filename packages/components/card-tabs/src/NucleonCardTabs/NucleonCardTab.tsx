import React from 'react';

import type { CardTabProps } from '../CardTab/CardTab.types';
import { NucleonCardTabsRow } from './NucleonCardTabsRow';

/** A CardTab outside CardTabs: Nucleon draws a card only in a row, so it is a row of one. */
export const NucleonCardTab = <IdType extends string | number>(
  props: CardTabProps<IdType>,
) => <NucleonCardTabsRow cards={[props]} />;
