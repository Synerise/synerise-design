import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import LegacySectionMessage from './LegacySectionMessage';
import NucleonSectionMessage from './NucleonSectionMessage/NucleonSectionMessage';
import type { SectionMessageProps } from './SectionMessage.types';

/**
 * Renders the legacy section message, or its Nucleon adapter under `DSProvider design="nucleon"`.
 * Only the adapter takes a ref: the legacy message never had one.
 */
const SectionMessage = forwardRef<HTMLDivElement, SectionMessageProps>(
  (props, ref) =>
    useDesign() === 'nucleon' ? (
      <NucleonSectionMessage {...props} ref={ref} />
    ) : (
      <LegacySectionMessage {...props} />
    ),
);

SectionMessage.displayName = 'SectionMessage';

export default SectionMessage;
