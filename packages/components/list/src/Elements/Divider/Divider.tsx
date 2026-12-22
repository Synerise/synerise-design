import React from 'react';

import { useDesign } from '@synerise/ds-core';

import NucleonListDivider from '../../NucleonList/NucleonListDivider';
import LegacyDivider, { type DividerProps } from './LegacyDivider';

const ListDivider = (props: DividerProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonListDivider {...props} />
  ) : (
    <LegacyDivider {...props} />
  );

export default ListDivider;
