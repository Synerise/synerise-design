import { type RefObject, useEffect, useLayoutEffect, useRef } from 'react';

/** The Nucleon layers whose stacking an app can set: each reads `--nc-<layer>-z-index`. */
export type NucleonLayer =
  | 'popup'
  | 'tooltip'
  | 'dropdown-menu'
  | 'select'
  | 'combobox'
  | 'dialog';

export type LayerContainerOptions = {
  /** Which Nucleon layer the overlay is: Popup and Popover are `popup`. */
  layer: NucleonLayer;
  /** The legacy `zIndex` prop; set, the overlay portals into a host that carries it. */
  zIndex?: number;
  /** The legacy `getPopupContainer(anchor)`; the host goes inside what it returns. */
  getPopupContainer?: (anchor: HTMLElement) => HTMLElement;
  /** The overlay's anchor (its trigger), read after the commit. */
  anchorRef: RefObject<HTMLElement | null>;
};

const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

/**
 * The portal `container` for a Nucleon overlay that honours the legacy `zIndex` and
 * `getPopupContainer` props. With `zIndex` it is a `display: contents` host in the resolved
 * container (or the body) that sets `--nc-<layer>-z-index`, which Nucleon's positioner inherits;
 * without, the resolved container itself. `undefined` when neither is set, so the overlay keeps
 * Nucleon's default (the body, stacked by the design bridge's lift).
 */
export const useLayerContainer = ({
  layer,
  zIndex,
  getPopupContainer,
  anchorRef,
}: LayerContainerOptions): RefObject<HTMLElement | null> | undefined => {
  const containerRef = useRef<HTMLElement | null>(null);
  const hostRef = useRef<HTMLElement | null>(null);
  // Latest values, so an inline getPopupContainer or a new zIndex never recreates the host: a removed
  // host would take the open overlay Base UI portalled into it out of the document.
  const latest = useRef({ getPopupContainer, zIndex });
  latest.current = { getPopupContainer, zIndex };
  const hasZIndex = zIndex !== undefined;

  const resolveContainer = (): HTMLElement | null => {
    const resolve = latest.current.getPopupContainer;
    const anchor = anchorRef.current;
    return resolve && anchor ? resolve(anchor) : null;
  };

  // One host per layer while a zIndex is set.
  useIsomorphicLayoutEffect(() => {
    if (!hasZIndex) {
      return undefined;
    }
    const host = document.createElement('div');
    host.setAttribute('data-ds-layer-host', layer);
    host.style.display = 'contents';
    host.style.setProperty(
      `--nc-${layer}-z-index`,
      String(latest.current.zIndex),
    );
    (resolveContainer() ?? document.body).appendChild(host);
    hostRef.current = host;
    containerRef.current = host;
    return () => {
      host.remove();
      hostRef.current = null;
      containerRef.current = null;
    };
  }, [hasZIndex, layer]);

  // After every commit: the resolved container, or the host moved into it when that changed
  // (appendChild moves the node with the portalled content still inside).
  useIsomorphicLayoutEffect(() => {
    const host = hostRef.current;
    if (!host) {
      containerRef.current = resolveContainer();
      return;
    }
    const parent = resolveContainer() ?? document.body;
    if (host.parentElement !== parent) {
      parent.appendChild(host);
    }
  });

  useIsomorphicLayoutEffect(() => {
    if (hasZIndex) {
      hostRef.current?.style.setProperty(
        `--nc-${layer}-z-index`,
        String(zIndex),
      );
    }
  }, [hasZIndex, layer, zIndex]);

  return hasZIndex || getPopupContainer ? containerRef : undefined;
};
