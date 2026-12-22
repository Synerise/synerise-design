import React from 'react';

import { useDesign } from '@synerise/ds-core';

import type { DescriptionProps } from './Description.types';
import LegacyDescription from './LegacyDescription';
import NucleonDescription from './NucleonDescription/NucleonDescription';

const Description = (props: DescriptionProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonDescription {...props} />
  ) : (
    <LegacyDescription {...props} />
  );

export default Description;
