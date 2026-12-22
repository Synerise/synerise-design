import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import type { BasicItemProps, NestedItemProps } from '../../ListItem.types';
import { DESTRUCTIVE_TONE } from '../../NucleonListItem/NucleonListItem.map';
import Text from '../Text/Text';
import LegacyDanger from './LegacyDanger';

/** Under `design="nucleon"` a danger row is a plain row whose label takes Nucleon's destructive tone. */
const Danger = forwardRef<HTMLDivElement, BasicItemProps & NestedItemProps>(
  (props, ref) =>
    useDesign() === 'nucleon' ? (
      <Text {...props} {...DESTRUCTIVE_TONE} ref={ref} />
    ) : (
      <LegacyDanger {...props} ref={ref} />
    ),
);

export default Danger;
