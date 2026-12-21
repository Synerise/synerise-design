import React, {
  cloneElement,
  forwardRef,
  type ReactElement,
  type ReactNode,
} from 'react';

import {
  LegacyDesignScope,
  OuterDesignScope,
  withOuterDesign,
} from '@synerise/ds-core';

import LegacyTooltip from '../LegacyTooltip';
import type { TooltipProps } from '../Tooltip.types';
import * as S from './NucleonTooltip.styles';
import {
  isTriggerElement,
  mergeTriggerProps,
  refOf,
  useMergedRefs,
} from './NucleonTooltipTrigger';

type OuterDesignTriggerProps = {
  element: ReactElement<Record<string, unknown>>;
};

/**
 * Stands in for the trigger element inside the legacy tooltip: takes the props and ref legacy's
 * PopoverTrigger gives it, and renders the element with them in the outer design.
 */
const OuterDesignTrigger = forwardRef<HTMLElement, OuterDesignTriggerProps>(
  (props, ref) => {
    // Legacy's PopoverTrigger adds its trigger props next to `element`.
    const { element, ...triggerProps } = props as OuterDesignTriggerProps &
      Record<string, unknown>;
    const mergedRef = useMergedRefs(ref, refOf(element));
    return (
      <OuterDesignScope>
        {cloneElement(element, {
          ...mergeTriggerProps(triggerProps, element.props),
          'data-state': triggerProps['data-state'],
          ref: mergedRef,
        })}
      </OuterDesignScope>
    );
  },
);

OuterDesignTrigger.displayName = 'OuterDesignTrigger';

/**
 * Legacy's PopoverTrigger hands its props to one element, so the trigger stays one element: the
 * consumer's, or a box around several nodes. Text needs no design and stays as it is.
 */
const toOuterTrigger = (children: ReactNode) => {
  if (isTriggerElement(children)) {
    return <OuterDesignTrigger element={children} />;
  }
  if (typeof children === 'object' && children !== null) {
    return (
      <OuterDesignTrigger element={<S.TriggerBox>{children}</S.TriggerBox>} />
    );
  }
  return children;
};

/**
 * `render` has no Nucleon surface (tooltip-06): the legacy tooltip renders it, its ds-popover and
 * ds-scrollbar kept legacy, while the trigger and the render() result keep the page's design.
 */
export const LegacyRenderFallback = forwardRef<HTMLElement, TooltipProps>(
  ({ render, children, ...props }, ref) => (
    <LegacyDesignScope>
      <LegacyTooltip
        {...props}
        ref={ref}
        render={render && (() => withOuterDesign(render()))}
      >
        {toOuterTrigger(children)}
      </LegacyTooltip>
    </LegacyDesignScope>
  ),
);

LegacyRenderFallback.displayName = 'LegacyRenderFallback';
