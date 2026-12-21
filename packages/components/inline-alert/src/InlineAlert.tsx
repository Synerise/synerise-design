import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import type { InlineAlertProps } from './InlineAlert.types';
import LegacyInlineAlert from './LegacyInlineAlert';
import NucleonInlineAlert from './NucleonInlineAlert/NucleonInlineAlert';

/**
 * Renders the legacy inline alert, or its Nucleon adapter under `DSProvider design="nucleon"`.
 * Only the adapter takes a ref: the legacy alert never had one.
 */
const InlineAlert = forwardRef<HTMLSpanElement, InlineAlertProps>(
  (props, ref) =>
    useDesign() === 'nucleon' ? (
      <NucleonInlineAlert {...props} ref={ref} />
    ) : (
      <LegacyInlineAlert {...props} />
    ),
);

InlineAlert.displayName = 'InlineAlert';

export default InlineAlert;
