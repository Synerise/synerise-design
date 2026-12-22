import React from 'react';

import { LegacyDesignScope, withOuterDesign } from '@synerise/ds-core';

import { RadioButton } from '../components';
import type { RadioButtonProps } from '../Radio.types';

/**
 * `Radio.Button` outside a Nucleon button group (alone, or in a group mixing it with plain radios):
 * the legacy button in a legacy scope, with the caller's content back in the outer design.
 */
export const NucleonRadioButton = ({
  children,
  ...props
}: RadioButtonProps) => (
  <LegacyDesignScope>
    <RadioButton {...props}>{withOuterDesign(children)}</RadioButton>
  </LegacyDesignScope>
);

export default NucleonRadioButton;
