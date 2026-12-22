import React, { type ComponentProps, forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import LegacyText from './LegacyText';
import { NucleonText } from './NucleonTypography/NucleonText';

export type { TextSize } from './LegacyText';

/**
 * Renders the legacy text, or its Nucleon adapter under `DSProvider design="nucleon"`.
 * Only the adapter takes a ref: the legacy text never had one.
 */
export const Text = forwardRef<
  HTMLSpanElement,
  ComponentProps<typeof LegacyText>
>((props, ref) =>
  useDesign() === 'nucleon' ? (
    <NucleonText {...props} ref={ref} />
  ) : (
    <LegacyText {...props} />
  ),
);

Text.displayName = 'Text';

export default Text;
