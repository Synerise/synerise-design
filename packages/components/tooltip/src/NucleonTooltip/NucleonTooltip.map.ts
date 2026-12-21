import type { ReactNode } from 'react';

import { toNucleonPosition, triggerSet } from '@synerise/ds-core';

import type { TooltipProps } from '../Tooltip.types';

export const OWNER = 'ds-tooltip';

/**
 * How each legacy prop reaches Nucleon. The decisions are the `tooltip-NN` rows of the batch-4
 * decision page.
 */
export const MAPPING = {
  title: 'TooltipContent children: the title line (tooltip-01)',
  type: 'largeSimple / largeScrollable stack the description under the title in the bubble; largeScrollable scrolls it in a ScrollArea (tooltip-02)',
  description: 'shown in the large types only, as before (tooltip-02)',
  icon: 'before the title, through toNucleonIcon (tooltip-03)',
  status: 'above the title (tooltip-03)',
  image: 'between the title and the description (tooltip-03)',
  shortCuts:
    'TooltipContent shortcut for text keys; Kbd caps rendered here for any other node (tooltip-04)',
  button:
    'at the end of the bubble; clicks inside it do not reach the trigger’s ancestors (tooltip-05)',
  render:
    'legacy fallback: the legacy Tooltip in LegacyDesignScope, render() and the trigger in the outer design (tooltip-06)',
  placement: 'side + align through ds-core toNucleonPosition (tooltip-07)',
  trigger:
    'filters Base UI’s open reasons: hover also opens on focus, click toggles, a press keeps a hover tooltip open (tooltip-08)',
  open: 'copied into the open state when it changes, as before (tooltip-09)',
  onOpenChange: 'called on every change (tooltip-09)',
  offset: 'Nucleon’s single 4 px sideOffset (tooltip-10)',
  zIndex:
    'ds-core useLayerContainer: a host carrying --nc-tooltip-z-index; unset, the design bridge’s zindex-tooltip (tooltip-11)',
  getPopupContainer:
    'where useLayerContainer puts the bubble, default ds-utils getPopupContainer (tooltip-12)',
  overlayStyle: 'style on the bubble (tooltip-13)',
  popoverProps:
    'open is honoured; other keys are dropped with a warning (tooltip-14)',
  timeToHideAfterClick:
    'closes a click-opened tooltip after the delay (tooltip-14)',
  disabled: 'children render alone (tooltip-16)',
} as const satisfies Partial<Record<keyof TooltipProps, string>>;

/**
 * A legacy placement as Nucleon's side and alignment, through ds-core's mapper. An unknown one
 * (only reachable from untyped code) opens on top, as legacy's default, and is reported.
 */
export const toSideAlign = (placement: TooltipProps['placement'] = 'top') => {
  const { position, dropped } = toNucleonPosition({ placement });
  return {
    side: position.side ?? 'top',
    align: position.align ?? 'center',
    isKnown: dropped.length === 0,
  };
};

/** Legacy shows the bubble only with one of these; shortCuts, image, button or status alone do not. */
export const hasContent = ({
  title,
  description,
  icon,
  render,
}: TooltipProps) =>
  Boolean(description || title || icon || typeof render === 'function');

export type Triggers = { hover: boolean; click: boolean; focus: boolean };

/** `[]` is no trigger at all (the tooltip opens only through `open`), as in legacy. */
export const toTriggers = (
  trigger: TooltipProps['trigger'] = 'hover',
): Triggers => {
  const set = triggerSet(trigger, []);
  return {
    hover: set.has('hover'),
    click: set.has('click'),
    focus: set.has('focus'),
  };
};

/** Text keys go to Nucleon's `shortcut`; a list with any other node is rendered as caps here. */
export const toShortcut = (shortCuts: ReactNode | ReactNode[]) => {
  const keys = (Array.isArray(shortCuts) ? shortCuts : [shortCuts]).filter(
    (key) => key !== null && key !== undefined && key !== false && key !== '',
  );
  const isText = keys.every(
    (key) => typeof key === 'string' || typeof key === 'number',
  );
  return isText
    ? { text: keys.map(String), nodes: [] }
    : { text: [], nodes: keys };
};

/** The popoverProps keys Nucleon has no use for; `open` is honoured. */
export const droppedPopoverProps = (
  popoverProps: TooltipProps['popoverProps'],
) =>
  Object.entries(popoverProps ?? {})
    .filter(([key, value]) => key !== 'open' && value !== undefined)
    .map(([key]) => key);
