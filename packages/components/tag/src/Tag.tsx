import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import LegacyTag from './LegacyTag';
import NucleonTag from './NucleonTag/NucleonTag';
import type { TagProps } from './Tag.types';

/**
 * Renders the legacy tag, or its Nucleon adapter under `DSProvider design="nucleon"`.
 * The ref is the root element: the legacy `<div>`, or the Nucleon `<span>` (still typed as a div).
 */
const Tag = forwardRef<HTMLDivElement, TagProps>((props, ref) =>
  useDesign() === 'nucleon' ? (
    <NucleonTag {...props} ref={ref} />
  ) : (
    <LegacyTag {...props} ref={ref} />
  ),
);

Tag.displayName = 'Tag';

export default Tag;
