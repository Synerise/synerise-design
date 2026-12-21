import '@synerise/nucleon/Tooltip/styles';

import React, { forwardRef, type MouseEvent, useId, useRef } from 'react';

import { designCompatWarning, useLayerContainer } from '@synerise/ds-core';
import { getPopupContainer as defaultGetPopupContainer } from '@synerise/ds-utils';
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from '@synerise/nucleon/Tooltip';

import type { TooltipProps } from '../Tooltip.types';
import { LegacyRenderFallback } from './LegacyRenderFallback';
import {
  droppedPopoverProps,
  hasContent,
  OWNER,
  toShortcut,
  toSideAlign,
} from './NucleonTooltip.map';
import * as S from './NucleonTooltip.styles';
import { NucleonTooltipBody } from './NucleonTooltipBody';
import { mergeTriggerProps, renderTrigger } from './NucleonTooltipTrigger';
import { useTooltipOpen } from './useTooltipOpen';

// A click inside the bubble would otherwise reach the trigger's ancestors through the portal.
const stopPropagation = (event: MouseEvent) => event.stopPropagation();

const NucleonTooltipBubble = forwardRef<HTMLElement, TooltipProps>(
  (
    {
      type = 'default',
      title,
      description,
      icon,
      status,
      image,
      button,
      shortCuts,
      placement,
      trigger = 'hover',
      open,
      onOpenChange,
      timeToHideAfterClick,
      zIndex,
      overlayStyle,
      popoverProps,
      getPopupContainer,
      children,
    },
    ref,
  ) => {
    const contentId = useId();
    // A ref, not state: Base UI re-attaches the trigger's ref as it re-renders.
    const triggerNode = useRef<HTMLElement | null>(null);
    const { isOpen, handleOpenChange, handleTriggerClick } = useTooltipOpen({
      open,
      onOpenChange,
      trigger,
      timeToHideAfterClick,
      forcedOpen: popoverProps?.open,
    });
    // Without a zIndex the design bridge already stacks tooltips at zindex-tooltip.
    const container = useLayerContainer({
      layer: 'tooltip',
      zIndex,
      getPopupContainer: getPopupContainer ?? defaultGetPopupContainer,
      anchorRef: triggerNode,
    });

    const dropped = droppedPopoverProps(popoverProps);
    if (dropped.length > 0) {
      designCompatWarning(
        OWNER,
        `popoverProps.${dropped.join(', popoverProps.')}`,
        'Nucleon positions and dismisses the tooltip itself; only popoverProps.open is kept.',
      );
    }

    const { side, align, isKnown } = toSideAlign(placement);
    if (!isKnown) {
      designCompatWarning(
        OWNER,
        'placement',
        `Unknown placement "${String(placement)}"; the tooltip opens on top.`,
      );
    }
    const shortcut = title && shortCuts ? toShortcut(shortCuts) : undefined;
    const attributes = {
      'data-popover-trigger': true,
      'data-testid': 'popover-tooltip-trigger',
      'data-state': isOpen ? 'open' : 'closed',
      'aria-controls': isOpen ? contentId : undefined,
    };

    return (
      <Tooltip isOpen={isOpen} onOpenChange={handleOpenChange}>
        <TooltipTrigger
          ref={triggerNode}
          render={(triggerProps) =>
            renderTrigger({
              children,
              forwardedRef: ref,
              triggerProps: mergeTriggerProps(triggerProps, {
                onClick: handleTriggerClick,
              }),
              attributes,
            })
          }
        />
        <TooltipContent
          container={container}
          id={contentId}
          side={side}
          align={align}
          className={S.classNames('ds-tooltip', S.LEGACY_HOOKS.bubble)}
          data-testid="popover-tooltip-content"
          onClick={stopPropagation}
          {...(overlayStyle && { style: overlayStyle })}
          {...(shortcut &&
            shortcut.text.length > 0 && { shortcut: shortcut.text })}
        >
          <NucleonTooltipBody
            type={type}
            title={title}
            description={description}
            icon={icon}
            status={status}
            image={image}
            button={button}
            keyNodes={shortcut?.nodes ?? []}
          />
        </TooltipContent>
      </Tooltip>
    );
  },
);

NucleonTooltipBubble.displayName = 'NucleonTooltipBubble';

/**
 * The Nucleon adapter: the legacy props on Nucleon's Tooltip parts, with legacy's trigger and
 * content hooks kept for E2E suites. See MAPPING in NucleonTooltip.map.ts.
 */
const NucleonTooltip = forwardRef<HTMLElement, TooltipProps>((props, ref) => {
  if (props.disabled || !hasContent(props)) {
    return <>{props.children}</>;
  }
  if (props.render) {
    return <LegacyRenderFallback {...props} ref={ref} />;
  }
  return <NucleonTooltipBubble {...props} ref={ref} />;
});

NucleonTooltip.displayName = 'NucleonTooltip';

export default NucleonTooltip;
