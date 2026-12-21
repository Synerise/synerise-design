import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import LegacyScrollbar from './LegacyScrollbar';
import NucleonScrollbar from './NucleonScrollbar/NucleonScrollbar';
import type { ScrollbarProps, VirtualScrollbarProps } from './Scrollbar.types';

/** Renders the legacy scrollbar, or its Nucleon adapter under `DSProvider design="nucleon"`. */
const Scrollbar = forwardRef<
  HTMLElement,
  ScrollbarProps | VirtualScrollbarProps
>((props, ref) =>
  useDesign() === 'nucleon' ? (
    <NucleonScrollbar {...props} ref={ref} />
  ) : (
    <LegacyScrollbar {...props} ref={ref} />
  ),
);

Scrollbar.displayName = 'Scrollbar';

export default Scrollbar;
