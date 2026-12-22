import React, { forwardRef, type HTMLAttributes } from 'react';

import * as S from './NucleonDropdown.styles';

/**
 * The span legacy wrapped a non-asChild trigger in. Base UI makes a custom trigger a button
 * (role, tabindex); this span only wraps the caller's own control, as legacy's did, so it drops them.
 */
export const WrapperTrigger = forwardRef<
  HTMLSpanElement,
  HTMLAttributes<HTMLSpanElement>
>(({ role: _role, tabIndex: _tabIndex, ...props }, ref) => (
  <S.Trigger ref={ref} {...props} />
));
WrapperTrigger.displayName = 'WrapperTrigger';
