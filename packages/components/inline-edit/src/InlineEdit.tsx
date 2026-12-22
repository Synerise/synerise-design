import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import type { InlineEditProps } from './InlineEdit.types';
import LegacyInlineEdit from './LegacyInlineEdit';
import NucleonInlineEdit from './NucleonInlineEdit/NucleonInlineEdit';

/**
 * Renders the legacy InlineEdit, or its Nucleon adapter under `DSProvider design="nucleon"`.
 * Only the adapter takes a ref: the legacy component never had one.
 */
const InlineEdit = forwardRef<HTMLDivElement, InlineEditProps>((props, ref) =>
  useDesign() === 'nucleon' ? (
    <NucleonInlineEdit {...props} ref={ref} />
  ) : (
    <LegacyInlineEdit {...props} />
  ),
);

InlineEdit.displayName = 'InlineEdit';

export default InlineEdit;
