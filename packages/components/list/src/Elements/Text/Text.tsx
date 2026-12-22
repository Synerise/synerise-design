import React from 'react';

import { useDesign } from '@synerise/ds-core';

import NucleonListItem from '../../NucleonList/NucleonListItem';
import LegacyText, { type TextProps } from './LegacyText';

export type { TextProps } from './LegacyText';

const Text = (props: TextProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonListItem {...props} />
  ) : (
    <LegacyText {...props} />
  );

export default Text;
