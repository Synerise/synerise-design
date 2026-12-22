import React from 'react';

import { useDesign } from '@synerise/ds-core';

import { NucleonDivider } from '../../NucleonListItem/NucleonDivider';
import type { DividerProps } from './Divider.types';
import { Divider as LegacyDivider } from './LegacyDivider';

export const Divider = (props: DividerProps) =>
  useDesign() === 'nucleon' ? <NucleonDivider /> : <LegacyDivider {...props} />;
