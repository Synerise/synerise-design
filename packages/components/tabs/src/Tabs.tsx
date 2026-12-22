import React from 'react';

import { useDesign } from '@synerise/ds-core';

import LegacyTabs from './LegacyTabs';
import NucleonTabs from './NucleonTabs/NucleonTabs';
import type { TabsProps } from './Tabs.types';

const Tabs = (props: TabsProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonTabs {...props} />
  ) : (
    <LegacyTabs {...props} />
  );

export default Tabs;
