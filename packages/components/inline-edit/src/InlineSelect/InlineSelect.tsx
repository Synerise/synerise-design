import React, { type ForwardedRef, forwardRef, type ReactElement } from 'react';

import { useDesign } from '@synerise/ds-core';
import type { ListItemProps } from '@synerise/ds-list-item';

import NucleonInlineSelect from '../NucleonInlineEdit/NucleonInlineSelect';
import type { InlineSelectProps } from './InlineSelect.types';
import LegacyInlineSelect from './LegacyInlineSelect';

/**
 * Renders the legacy InlineSelect, or its Nucleon adapter under `DSProvider design="nucleon"`.
 * Only the adapter takes a ref, and only when it renders Nucleon's select.
 */
const InlineSelect = forwardRef(
  <ItemType extends ListItemProps>(
    props: InlineSelectProps<ItemType>,
    ref: ForwardedRef<HTMLDivElement>,
  ) =>
    useDesign() === 'nucleon' ? (
      <NucleonInlineSelect {...props} ref={ref} />
    ) : (
      <LegacyInlineSelect {...(props as InlineSelectProps)} />
    ),
) as (<ItemType extends ListItemProps>(
  props: InlineSelectProps<ItemType> & { ref?: ForwardedRef<HTMLDivElement> },
) => ReactElement) & { displayName?: string };

InlineSelect.displayName = 'InlineSelect';

export default InlineSelect;
