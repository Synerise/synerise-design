import { useEffect, useRef, useState } from 'react';

import type { TooltipProps as NucleonTooltipProps } from '@synerise/nucleon/Tooltip';

import type { TooltipProps } from '../Tooltip.types';
import { type Triggers, toTriggers } from './NucleonTooltip.map';

type OpenChangeDetails = Parameters<
  NonNullable<NucleonTooltipProps['onOpenChange']>
>[1];

type Options = Pick<
  TooltipProps,
  'open' | 'onOpenChange' | 'trigger' | 'timeToHideAfterClick'
> & {
  /** `popoverProps.open`: when set, it wins over everything else. */
  forcedOpen?: boolean;
};

/** Which of the tooltip's triggers each Base UI reason belongs to; other reasons always apply. */
const isReasonEnabled = (reason: string | undefined, triggers: Triggers) => {
  switch (reason) {
    case 'trigger-hover':
      return triggers.hover;
    case 'trigger-focus':
    case 'focus-out':
      return triggers.hover || triggers.focus;
    // The trigger's own click toggles a click tooltip; a press keeps a hover one open.
    case 'trigger-press':
      return false;
    default:
      return true;
  }
};

/**
 * Legacy's open state on Nucleon's events: `open` is copied in when it changes (hover can still
 * change it), and Base UI's reasons are kept only for the triggers the tooltip has.
 */
export const useTooltipOpen = ({
  open,
  onOpenChange,
  trigger,
  timeToHideAfterClick = 0,
  forcedOpen,
}: Options) => {
  const [isOpen, setIsOpen] = useState(Boolean(open));
  const isOpenRef = useRef(isOpen);
  isOpenRef.current = isOpen;
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const triggers = toTriggers(trigger);
  const hidesAfterClick = trigger === 'click' && timeToHideAfterClick > 0;

  useEffect(() => {
    setIsOpen(Boolean(open));
  }, [open]);

  useEffect(
    () => () => {
      hideTimer.current && clearTimeout(hideTimer.current);
    },
    [],
  );

  const change = (next: boolean) => {
    if (!hidesAfterClick) {
      setIsOpen(next);
      onOpenChange?.(next);
      return;
    }
    hideTimer.current && clearTimeout(hideTimer.current);
    setIsOpen(next);
    if (!next) {
      onOpenChange?.(false);
      return;
    }
    hideTimer.current = setTimeout(() => {
      onOpenChange?.(false);
      setIsOpen(false);
    }, timeToHideAfterClick);
  };

  const handleOpenChange = (next: boolean, details: OpenChangeDetails) => {
    isReasonEnabled(details?.reason, triggers) && change(next);
  };

  const handleTriggerClick = () => {
    triggers.click && change(!isOpenRef.current);
  };

  return {
    isOpen: forcedOpen ?? isOpen,
    handleOpenChange,
    handleTriggerClick,
  };
};
