import React from 'react';

import { useDesign } from '@synerise/ds-core';

import NucleonDescriptionRow from '../NucleonDescription/NucleonDescriptionRow';
import type { DescriptionRowProps } from './DescriptionRow.types';
import LegacyDescriptionRow from './LegacyDescriptionRow';

const DescriptionRow = (props: DescriptionRowProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonDescriptionRow {...props} />
  ) : (
    <LegacyDescriptionRow {...props} />
  );

export default DescriptionRow;
