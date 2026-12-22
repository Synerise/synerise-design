import React, { type ComponentProps } from 'react';

import { useDesign } from '@synerise/ds-core';

import NucleonItemWrapper from '../../NucleonList/NucleonItemWrapper';
import LegacyItemWrapper from './LegacyItemWrapper';

type ItemWrapperProps = ComponentProps<typeof LegacyItemWrapper>;

const ItemWrapper = (props: ItemWrapperProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonItemWrapper {...props} />
  ) : (
    <LegacyItemWrapper {...props} />
  );

export default ItemWrapper;
