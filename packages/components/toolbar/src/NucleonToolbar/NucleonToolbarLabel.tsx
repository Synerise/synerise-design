import '@synerise/nucleon/FloatingBar/styles';

import React, { forwardRef } from 'react';

import { FloatingBarText } from '@synerise/nucleon/FloatingBar';

import type { ToolbarLabelProps } from '../Toolbar.types';
import { withRootClass } from './NucleonToolbar.map';

/** A legacy ToolbarLabel as Nucleon's FloatingBarText. */
export const NucleonToolbarLabel = forwardRef<
  HTMLSpanElement,
  ToolbarLabelProps
>(({ className, ...rest }, ref) => (
  <FloatingBarText
    {...rest}
    ref={ref}
    className={withRootClass('ds-toolbar-label', className)}
  />
));
NucleonToolbarLabel.displayName = 'NucleonToolbarLabel';
