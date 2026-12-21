import { type RefObject, useEffect, useLayoutEffect, useRef } from 'react';

/** The side of its anchor a Nucleon Popup, Popover or Tooltip opens on. */
export type NucleonSide = 'top' | 'bottom' | 'left' | 'right';
/** Where along that side it lines up with the anchor. */
export type NucleonAlign = 'start' | 'center' | 'end';

/** The floating-ui placements ds-popover takes. */
export type FloatingPlacement =
  | NucleonSide
  | `${NucleonSide}-start`
  | `${NucleonSide}-end`;

/** The antd-era placement names ds-tooltip, ds-popconfirm and ds-dropdown take. */
export type LegacyPlacementName =
  | 'topLeft'
  | 'top'
  | 'topCenter'
  | 'topRight'
  | 'bottomLeft'
  | 'bottom'
  | 'bottomCenter'
  | 'bottomRight'
  | 'right'
  | 'left'
  | 'leftTop'
  | 'leftBottom'
  | 'rightTop'
  | 'rightBottom';

export type DsPlacement = FloatingPlacement | LegacyPlacementName;

/** ds-popover's `offsetConfig`: floating-ui's offset options, or a function of the layout. */
export type DsOffsetConfig =
  | {
      enabled?: boolean;
      mainAxis?: number;
      crossAxis?: number;
      alignmentAxis?: number | null;
    }
  | ((...args: never[]) => unknown);

/** The positioning props a Nucleon Popup, Popover or Tooltip content takes; only the set ones. */
export type NucleonPosition = {
  side?: NucleonSide;
  align?: NucleonAlign;
  sideOffset?: number;
  alignOffset?: number;
};

export type NucleonPositionResult = {
  position: NucleonPosition;
  /** The legacy props whose value has no Nucleon form; the adapter warns about them. */
  dropped: Array<'placement' | 'offsetConfig'>;
};

export type DsTrigger = 'click' | 'hover' | 'focus';

const LEGACY_PLACEMENT: Record<LegacyPlacementName, FloatingPlacement> = {
  top: 'top',
  topCenter: 'top',
  topLeft: 'top-start',
  topRight: 'top-end',
  bottom: 'bottom',
  bottomCenter: 'bottom',
  bottomLeft: 'bottom-start',
  bottomRight: 'bottom-end',
  left: 'left',
  leftTop: 'left-start',
  leftBottom: 'left-end',
  right: 'right',
  rightTop: 'right-start',
  rightBottom: 'right-end',
};

const SIDES: readonly string[] = ['top', 'bottom', 'left', 'right'];
const ALIGNS: Readonly<Record<string, NucleonAlign>> = {
  start: 'start',
  end: 'end',
};

const isLegacyPlacementName = (value: string): value is LegacyPlacementName =>
  Object.hasOwn(LEGACY_PLACEMENT, value);

const toSideAndAlign = (
  placement: string,
): Pick<NucleonPosition, 'side' | 'align'> | undefined => {
  const floating = isLegacyPlacementName(placement)
    ? LEGACY_PLACEMENT[placement]
    : placement;
  const [side, alignment, ...extra] = floating.split('-');
  if (!SIDES.includes(side) || extra.length > 0) {
    return undefined;
  }
  if (alignment === undefined) {
    return { side: side as NucleonSide, align: 'center' };
  }
  const align = ALIGNS[alignment];
  return align ? { side: side as NucleonSide, align } : undefined;
};

const toOffsets = (
  offsetConfig: Exclude<DsOffsetConfig, (...args: never[]) => unknown>,
): Pick<NucleonPosition, 'sideOffset' | 'alignOffset'> => {
  if (offsetConfig.enabled === false) {
    return { sideOffset: 0 };
  }
  const { mainAxis, crossAxis, alignmentAxis } = offsetConfig;
  // Base UI feeds alignOffset to floating-ui's crossAxis and alignmentAxis alike.
  const alignOffset = alignmentAxis ?? crossAxis;
  return {
    ...(mainAxis !== undefined && { sideOffset: mainAxis }),
    ...(alignOffset !== undefined && { alignOffset }),
  };
};

/**
 * Reads a legacy `placement` (floating-ui or antd-era name) and `offsetConfig` into the `side`,
 * `align`, `sideOffset` and `alignOffset` a Nucleon overlay takes. Unset props give no key, so
 * Nucleon's own defaults (its side, its gap) stay; values it cannot read are named in `dropped`.
 */
export const toNucleonPosition = ({
  placement,
  offsetConfig,
}: {
  placement?: DsPlacement | (string & {});
  offsetConfig?: DsOffsetConfig;
}): NucleonPositionResult => {
  const dropped: NucleonPositionResult['dropped'] = [];
  const sideAndAlign =
    placement === undefined ? undefined : toSideAndAlign(placement);
  if (placement !== undefined && !sideAndAlign) {
    dropped.push('placement');
  }
  let offsets: Pick<NucleonPosition, 'sideOffset' | 'alignOffset'> = {};
  if (typeof offsetConfig === 'function') {
    dropped.push('offsetConfig');
  } else if (offsetConfig) {
    offsets = toOffsets(offsetConfig);
  }
  return { position: { ...sideAndAlign, ...offsets }, dropped };
};

/** A legacy `trigger` (one or a list) as a set; `fallback` when it is unset or empty. */
export const triggerSet = (
  trigger: DsTrigger | readonly DsTrigger[] | undefined,
  fallback: readonly DsTrigger[],
): ReadonlySet<DsTrigger> => {
  const list = trigger === undefined ? [] : ([] as DsTrigger[]).concat(trigger);
  return new Set(list.length > 0 ? list : fallback);
};

const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * Resolves a legacy `getPopupContainer(anchor)` into the `container` a Nucleon overlay's portal
 * takes: a ref filled after every commit from the anchor's ref. Base UI's portal waits for an empty
 * ref, so an overlay open at first render still lands in the right container. `undefined` without
 * `getPopupContainer`, so the overlay keeps Nucleon's default (the body).
 */
export const usePopupContainer = (
  getPopupContainer: ((anchor: HTMLElement) => HTMLElement) | undefined,
  anchorRef: RefObject<HTMLElement | null>,
): RefObject<HTMLElement | null> | undefined => {
  const containerRef = useRef<HTMLElement | null>(null);
  useIsomorphicLayoutEffect(() => {
    const anchor = anchorRef.current;
    containerRef.current =
      getPopupContainer && anchor ? getPopupContainer(anchor) : null;
  });
  return getPopupContainer ? containerRef : undefined;
};
