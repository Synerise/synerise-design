import '@synerise/nucleon/Separator/styles';

import React, { forwardRef } from 'react';

import { Separator } from '@synerise/nucleon/Separator';

import type { ToolbarDividerProps } from '../Toolbar.types';
import { withRootClass } from './NucleonToolbar.map';

/** A legacy ToolbarDivider as Nucleon's vertical Separator, which a FloatingBar sizes. */
export const NucleonToolbarDivider = forwardRef<
  HTMLDivElement,
  ToolbarDividerProps
>(({ className, ...rest }, ref) => (
  <Separator
    {...rest}
    ref={ref}
    orientation="vertical"
    className={withRootClass('ds-toolbar-divider', className)}
  />
));
NucleonToolbarDivider.displayName = 'NucleonToolbarDivider';
