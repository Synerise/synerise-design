import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import type { BasicItemProps, NestedItemProps } from '../../ListItem.types';
import Text from '../Text/Text';
import LegacySelect from './LegacySelect';

/** Under `design="nucleon"` a select row reveals its suffix on hover or focus, as legacy does. */
const Select = forwardRef<HTMLDivElement, BasicItemProps & NestedItemProps>(
  (props, ref) =>
    useDesign() === 'nucleon' ? (
      <Text
        {...props}
        suffixVisibilityTrigger={props.suffixVisibilityTrigger ?? 'hover'}
        ref={ref}
      />
    ) : (
      <LegacySelect {...props} ref={ref} />
    ),
);

export default Select;
