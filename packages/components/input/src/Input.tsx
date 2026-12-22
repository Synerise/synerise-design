import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import type { InputProps } from './Input.types';
import {
  Input as LegacyInput,
  RawInput as LegacyRawInput,
} from './LegacyInput';
import { NucleonInput, NucleonRawInput } from './NucleonInput/NucleonInput';

export const Input = forwardRef<HTMLDivElement, InputProps>((props, ref) =>
  useDesign() === 'nucleon' ? (
    <NucleonInput {...props} ref={ref} />
  ) : (
    <LegacyInput {...props} ref={ref} />
  ),
);

export const RawInput = (props: InputProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonRawInput {...props} />
  ) : (
    <LegacyRawInput {...props} />
  );

export { default as InputGroup } from './InputGroup';
export { default as InputMultivalue } from './InputMultivalue/InputMultivalue';
