import { type CSSProperties, isValidElement, type ReactNode } from 'react';

import { isLegacyIcon } from '@synerise/ds-core';

import type { PopconfirmProps } from '../Popconfirm.types';

export type Change = 'same' | 'renamed' | 'changed' | 'dropped';

/** The legacy API row by row, for the package docs and the compat page. */
export const MAPPING: {
  was: string;
  now: string;
  change: Change;
  note: string;
}[] = [
  {
    was: 'Popconfirm',
    now: 'Popover + PopoverTrigger + PopoverContent (Header, Body, Footer)',
    change: 'changed',
    note: 'No arrow; the layer is 320 px wide and keeps data-testid="popover-popconfirm-content".',
  },
  {
    was: 'title / icon',
    now: 'PopoverHeader title / icon',
    change: 'changed',
    note: 'The icon sits in a 40 px outlined, muted box: a legacy Icon colour or size is dropped.',
  },
  {
    was: 'closeIcon',
    now: 'PopoverHeader actions: a PopoverClose ghost icon Button',
    change: 'changed',
    note: 'Labelled DS.POPCONFIRM.CLOSE; closes without onOpenChange, as before.',
  },
  {
    was: 'description / withLink',
    now: 'PopoverBody',
    change: 'same',
    note: 'A string description alone becomes the accessible description.',
  },
  {
    was: 'images / imagesAutoplay / imagesAutoplaySpeed',
    now: 'ds-carousel in the PopoverBody, legacy',
    change: 'same',
    note: 'Legacy fallback: Nucleon has no slideshow, so the carousel renders legacy (LegacyDesignScope).',
  },
  {
    was: 'okText / cancelText / okType / okButtonProps / cancelButtonProps / onConfirm / onCancel',
    now: 'two ds-buttons in a PopoverFooter',
    change: 'same',
    note: 'ds-button renders Nucleon Buttons under Nucleon, so its type mapping and every button prop stay.',
  },
  {
    was: 'hideButtons',
    now: 'no PopoverFooter',
    change: 'same',
    note: '',
  },
  {
    was: 'buttonsAlign',
    now: '—',
    change: 'dropped',
    note: 'The footer keeps its actions at the end; "left" warns.',
  },
  {
    was: 'titlePadding',
    now: '—',
    change: 'dropped',
    note: 'Accepted with nothing to adjust: Popover owns its spacing.',
  },
  {
    was: 'placement',
    now: 'PopoverContent side / align (toNucleonPosition)',
    change: 'renamed',
    note: 'The default stays top.',
  },
  {
    was: 'offsetConfig',
    now: 'PopoverContent sideOffset / alignOffset',
    change: 'renamed',
    note: 'Unset, Nucleon’s gap replaces the 16 px the arrow needed. A function warns.',
  },
  {
    was: 'flipConfig / shiftConfig',
    now: '—',
    change: 'dropped',
    note: 'Base UI keeps the layer in view; a set value warns.',
  },
  {
    was: 'getPopupContainer',
    now: 'PopoverContent container (useLayerContainer)',
    change: 'renamed',
    note: '',
  },
  {
    was: 'zIndex',
    now: 'PopoverContent container: a layer host with --nc-popup-z-index (useLayerContainer)',
    change: 'renamed',
    note: 'Unset, the design bridge stacks Nucleon popups above the legacy modal band.',
  },
  {
    was: 'trigger',
    now: 'PopoverTrigger (press)',
    change: 'changed',
    note: 'click as before; [] opens only from open; hover / focus open on press and warn.',
  },
  {
    was: 'open / onOpenChange / staticVisible / disabled',
    now: 'Popover isOpen / onOpenChange',
    change: 'same',
    note: 'The legacy state: open syncs false → true; staticVisible ignores Escape and outside press.',
  },
  {
    was: 'children / asChild / ref',
    now: 'PopoverTrigger render',
    change: 'same',
    note: 'The child is the trigger (asChild=false or a non-element child: a flex span); ref is the trigger.',
  },
  {
    was: 'overlayClassName / overlayStyle',
    now: 'PopoverContent className / style / width',
    change: 'renamed',
    note: 'overlayStyle.width (number or px) becomes the width prop.',
  },
  {
    was: 'class hooks',
    now: 'ds-popconfirm on the layer',
    change: 'changed',
    note: 'data-testid popover-popconfirm-trigger / -content, data-popover-trigger and data-popover-content stay.',
  },
  {
    was: 'closeAllOverlays',
    now: 'registerOverlay kind "popconfirm"',
    change: 'same',
    note: '',
  },
  {
    was: 'ConfirmMessage / Popconfirm.ConfirmMessage',
    now: 'unchanged (ds-tooltip)',
    change: 'same',
    note: 'No Nucleon branch of its own: the bubble follows ds-tooltip.',
  },
];

export const TRIGGER_TEST_ID = 'popover-popconfirm-trigger';
export const CONTENT_TEST_ID = 'popover-popconfirm-content';

/** As the legacy popconfirm decides it: an empty list opens only from `open`. */
export const opensOnPress = (trigger: PopconfirmProps['trigger']) =>
  !Array.isArray(trigger) || trigger.length > 0;

/** The legacy triggers a Nucleon Popover trigger does not take; they open on press instead. */
export const pressOnlyTriggers = (trigger: PopconfirmProps['trigger']) =>
  ([] as string[])
    .concat(trigger ?? [])
    .filter((kind) => kind === 'hover' || kind === 'focus');

/** Base UI's reasons, as `Popover`'s `onOpenChange` reports them. */
export type OpenChangeReason =
  | 'trigger-press'
  | 'trigger-hover'
  | 'trigger-focus'
  | 'outside-press'
  | 'escape-key'
  | 'close-press'
  | 'focus-out'
  | 'imperative-action'
  | 'cancel-open'
  | 'none';

/**
 * What the legacy popconfirm did for each way of opening or closing: ignore it, close without
 * telling the caller (its close icon), or set the state and call `onOpenChange`.
 */
export const openChangeAction = (
  reason: OpenChangeReason,
  {
    pressOpens,
    staticVisible,
  }: { pressOpens: boolean; staticVisible?: boolean },
): 'ignore' | 'close-silently' | 'update' => {
  if (reason === 'trigger-press' && !pressOpens) {
    return 'ignore';
  }
  if (
    staticVisible &&
    (reason === 'outside-press' || reason === 'escape-key')
  ) {
    return 'ignore';
  }
  if (reason === 'close-press') {
    return 'close-silently';
  }
  return 'update';
};

const PX = /^(\d+(?:\.\d+)?)px$/;

/** `overlayStyle.width` in px becomes Nucleon's `width` prop; every other key stays inline. */
export const splitOverlayStyle = (
  overlayStyle: CSSProperties | undefined,
): { width?: number; style?: CSSProperties } => {
  if (!overlayStyle || overlayStyle.width === undefined) {
    return { style: overlayStyle };
  }
  const { width, ...style } = overlayStyle;
  const pixels =
    typeof width === 'number' ? width : PX.exec(String(width))?.[1];
  return pixels === undefined
    ? { style: overlayStyle }
    : { width: Number(pixels), style };
};

export const hasNode = (node: ReactNode) =>
  node !== undefined && node !== null && node !== false && node !== '';

/**
 * Whether the trigger element is a real `<button>`, before it mounts: a host element by its tag, a
 * legacy Icon never; any other component is assumed to render one (ds-button) and is checked on the
 * element after mount.
 */
export const guessNativeButton = (trigger: ReactNode) => {
  if (!isValidElement(trigger)) {
    return false;
  }
  if (typeof trigger.type === 'string') {
    return trigger.type === 'button';
  }
  return !isLegacyIcon(trigger);
};

export const layerClassName = (overlayClassName?: string) =>
  ['ds-popconfirm', overlayClassName].filter(Boolean).join(' ');
