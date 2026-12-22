import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import type { InputNumberProps } from './InputNumber.types';
import LegacyInputNumber from './LegacyInputNumber';
import NucleonInputNumber from './NucleonInputNumber/NucleonInputNumber';

// The legacy input number exposes no ref; the ref reaches the box under design="nucleon" only.
const InputNumber = forwardRef<HTMLDivElement, InputNumberProps>(
  (props, ref) =>
    useDesign() === 'nucleon' ? (
      <NucleonInputNumber {...props} ref={ref} />
    ) : (
      <LegacyInputNumber {...props} />
    ),
);
InputNumber.displayName = 'InputNumber';

export default InputNumber;
