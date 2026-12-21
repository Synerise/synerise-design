import React from 'react';

import { useDesign } from '@synerise/ds-core';

import type { BroadcastBarProps } from './BroadcastBar.types';
import LegacyBroadcastBar from './LegacyBroadcastBar';
import NucleonBroadcastBar from './NucleonBroadcastBar/NucleonBroadcastBar';

/** Renders the legacy broadcast bar, or its Nucleon adapter under `DSProvider design="nucleon"`. */
const BroadcastBar = (props: BroadcastBarProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonBroadcastBar {...props} />
  ) : (
    <LegacyBroadcastBar {...props} />
  );

export default BroadcastBar;
