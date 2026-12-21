import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import type { CheckboxProps } from './Checkbox.types';
import CheckboxGroup from './CheckboxGroup';
import LegacyCheckbox from './LegacyCheckbox';
import NucleonCheckbox from './NucleonCheckbox/NucleonCheckbox';

/**
 * Renders the legacy checkbox, or its Nucleon adapter under `DSProvider design="nucleon"`.
 * Only the adapter takes a ref (its root `<label>`): the legacy checkbox never had one.
 */
const CheckboxRoot = forwardRef<HTMLLabelElement, CheckboxProps>(
  (props, ref) =>
    useDesign() === 'nucleon' ? (
      <NucleonCheckbox {...props} ref={ref} />
    ) : (
      <LegacyCheckbox {...props} />
    ),
);

CheckboxRoot.displayName = 'Checkbox';

export const Checkbox = Object.assign(CheckboxRoot, { Group: CheckboxGroup });

export default Checkbox;
