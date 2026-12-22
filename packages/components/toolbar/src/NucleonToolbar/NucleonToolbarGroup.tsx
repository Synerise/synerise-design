import '@synerise/nucleon/FloatingBar/styles';

import React, { forwardRef } from 'react';

import { FloatingBar } from '@synerise/nucleon/FloatingBar';

import type { ToolbarGroupProps } from '../Toolbar.types';
import { withRootClass } from './NucleonToolbar.map';

/** A legacy ToolbarGroup as Nucleon's FloatingBar: one Tab stop, the arrow keys between its tools. */
export const NucleonToolbarGroup = forwardRef<
  HTMLDivElement,
  ToolbarGroupProps
>(
  // isCompact has no Nucleon counterpart: the bar's own gap is already tight.
  ({ isCompact: _isCompact, className, ...rest }, ref) => (
    <FloatingBar
      {...rest}
      ref={ref}
      className={withRootClass('ds-toolbar-group', className)}
    />
  ),
);
NucleonToolbarGroup.displayName = 'NucleonToolbarGroup';
