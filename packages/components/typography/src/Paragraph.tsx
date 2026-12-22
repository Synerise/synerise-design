import React, { type ComponentProps, forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import { Paragraph as LegacyParagraph } from './LegacyParagraph';
import { NucleonParagraph } from './NucleonTypography/NucleonParagraph';

/**
 * Renders the legacy paragraph, or its Nucleon adapter under `DSProvider design="nucleon"`.
 * Only the adapter takes a ref: the legacy paragraph never had one.
 */
export const Paragraph = forwardRef<
  HTMLSpanElement,
  ComponentProps<typeof LegacyParagraph>
>((props, ref) =>
  useDesign() === 'nucleon' ? (
    <NucleonParagraph {...props} ref={ref} />
  ) : (
    <LegacyParagraph {...props} />
  ),
);

Paragraph.displayName = 'Paragraph';
