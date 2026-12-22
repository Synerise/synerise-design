import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import LegacyTitle from './LegacyTitle';
import { NucleonTitle } from './NucleonTypography/NucleonTitle';
import type { Props } from './Title.types';

/**
 * Renders the legacy title, or its Nucleon adapter under `DSProvider design="nucleon"`.
 * Only the adapter takes a ref: the legacy title never had one.
 */
const Title = forwardRef<HTMLHeadingElement, Props>((props, ref) =>
  useDesign() === 'nucleon' ? (
    <NucleonTitle {...props} ref={ref} />
  ) : (
    <LegacyTitle {...props} />
  ),
);

Title.displayName = 'Title';

export default Title;
