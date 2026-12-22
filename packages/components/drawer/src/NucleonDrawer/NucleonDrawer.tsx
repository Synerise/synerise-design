import '@synerise/nucleon/Dialog/styles';
import '@synerise/nucleon/Scrim/styles';
import '@synerise/nucleon/Surface/styles';

import React, {
  type CSSProperties,
  forwardRef,
  type KeyboardEvent as ReactKeyboardEvent,
  type Ref,
  type RefObject,
  type TransitionEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';

import {
  createOverlayCloseEvent,
  designCompatWarning,
  OverlayZIndexProvider,
  registerOverlay,
  useOverlayZIndex,
  useResolvedOverlayZIndex,
} from '@synerise/ds-core';
import { useFocusTrap, useLatestRef } from '@synerise/ds-utils';
import {
  Dialog,
  DialogContent,
  type DialogProps,
} from '@synerise/nucleon/Dialog';
import { Scrim } from '@synerise/nucleon/Scrim';

import { DrawerContentWrapper, DrawerRoot } from '../Drawer.styles';
import type { DrawerCloseTrigger, DrawerProps } from '../Drawer.types';
import {
  BODY_CLASS_NAME,
  dialogLabel,
  hostClassName,
  isModalDrawer,
  PANEL_CLASS_NAME,
  rootClassName,
  toDialogWidth,
} from './NucleonDrawer.map';
import * as S from './NucleonDrawer.styles';

const DEFAULT_WIDTH = 256;

type OpenChangeDetails = Parameters<
  NonNullable<DialogProps['onOpenChange']>
>[1];

/** One callback ref that fills both the caller's ref and the drawer's own. */
const mergeRefs =
  <T,>(...refs: (Ref<T> | undefined)[]) =>
  (node: T | null) => {
    for (const ref of refs) {
      if (typeof ref === 'function') {
        ref(node);
      } else if (ref) {
        (ref as { current: T | null }).current = node;
      }
    }
  };

/** Joins the overlay registry while open, so `closeAllOverlays()` calls the same `onClose` as Escape. */
const useRegisteredOverlay = (
  isOpen: boolean,
  onClose: DrawerProps['onClose'],
  targetRef: RefObject<HTMLElement | null>,
) => {
  const onCloseRef = useLatestRef(onClose);
  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }
    return registerOverlay({
      kind: 'drawer',
      close: () =>
        onCloseRef.current?.(
          createOverlayCloseEvent<DrawerCloseTrigger>(targetRef.current),
        ),
    });
  }, [isOpen, onCloseRef, targetRef]);
};

/**
 * The modal drawer: Nucleon's Dialog at `placement="drawer"`, portalled into a host that carries the
 * legacy root classes (and the z-index, when the drawer has its own or sits in another overlay).
 */
const NucleonModalDrawer = forwardRef<HTMLDivElement, DrawerProps>(
  (
    {
      open,
      visible,
      placement = 'right',
      width = DEFAULT_WIDTH,
      keyboard = true,
      getContainer,
      zIndex,
      onClose,
      afterVisibleChange,
      className,
      style,
      title,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledby,
      children,
      // Handled by Nucleon's drawer: it always has a scrim, never closes on it, and unmounts on close.
      mask: _mask,
      maskClosable: _maskClosable,
      destroyOnClose,
      height: _height,
      closable: _closable,
      ...rest
    },
    ref,
  ) => {
    const isOpen = open ?? visible ?? false;
    const [isMounted, setIsMounted] = useState(isOpen);
    const [host, setHost] = useState<HTMLDivElement | null>(null);
    const panelRef = useRef<HTMLDivElement>(null);
    const rootRef = useMemo(() => mergeRefs(ref, panelRef), [ref]);
    const parentZIndex = useOverlayZIndex();
    const resolvedZIndex = useResolvedOverlayZIndex(zIndex);
    const isStacked = zIndex !== undefined || parentZIndex !== undefined;

    useEffect(() => {
      if (isOpen) {
        setIsMounted(true);
      }
    }, [isOpen]);

    useRegisteredOverlay(isOpen, onClose, panelRef);

    if (destroyOnClose === false) {
      designCompatWarning(
        'ds-drawer',
        'destroyOnClose',
        'Nucleon’s drawer unmounts its content on close; false cannot keep it',
      );
    }

    const handleOpenChange = (
      nextOpen: boolean,
      details: OpenChangeDetails,
    ) => {
      if (nextOpen) {
        return;
      }
      if (!keyboard && details.reason === 'escape-key') {
        details.cancel();
        return;
      }
      onClose?.(details.event as unknown as DrawerCloseTrigger);
    };

    const handleOpenChangeComplete = (isNowOpen: boolean) => {
      afterVisibleChange?.(isNowOpen);
      if (!isNowOpen) {
        setIsMounted(false);
      }
    };

    if (!isMounted) {
      return null;
    }

    const container =
      (typeof getContainer === 'function' ? getContainer() : undefined) ??
      document.body;
    const hostStyle = {
      display: 'contents',
      ...(isStacked && { '--nc-dialog-z-index': resolvedZIndex }),
    } as CSSProperties;
    const { width: dialogWidth, style: widthStyle } = toDialogWidth(width);
    const label = dialogLabel({
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledby,
      title,
    });

    return (
      <>
        {createPortal(
          <div
            ref={setHost}
            className={hostClassName(isOpen)}
            data-visible={isOpen}
            style={hostStyle}
          />,
          container,
        )}
        {host && (
          <Dialog
            isOpen={isOpen}
            onOpenChange={handleOpenChange}
            onOpenChangeComplete={handleOpenChangeComplete}
          >
            <DialogContent
              {...rest}
              ref={rootRef}
              container={host}
              placement="drawer"
              initialFocus={panelRef}
              {...(dialogWidth !== undefined && { width: dialogWidth })}
              {...(label !== undefined && { 'aria-label': label })}
              {...(ariaLabelledby !== undefined && {
                'aria-labelledby': ariaLabelledby,
              })}
              className={`${rootClassName(placement, isOpen, className)} ${PANEL_CLASS_NAME}`}
              style={{ ...widthStyle, ...style }}
            >
              <OverlayZIndexProvider value={resolvedZIndex}>
                <S.Body className={BODY_CLASS_NAME}>{children}</S.Body>
              </OverlayZIndexProvider>
            </DialogContent>
          </Dialog>
        )}
      </>
    );
  },
);
NucleonModalDrawer.displayName = 'NucleonModalDrawer';

/**
 * The non-modal drawer (no mask, or rendered in place): a panel over the page, which Dialog does not
 * model. It keeps the legacy slide-in box and root, so the call site's position and z-index still
 * apply, and draws the panel as Nucleon's modal surface.
 */
const NucleonPanelDrawer = forwardRef<HTMLDivElement, DrawerProps>(
  (
    {
      open,
      visible,
      placement = 'right',
      width = DEFAULT_WIDTH,
      height,
      mask = true,
      maskClosable = true,
      keyboard = true,
      destroyOnClose = false,
      getContainer,
      zIndex,
      onClose,
      afterVisibleChange,
      className,
      style,
      title,
      closable: _closable,
      'aria-label': ariaLabel,
      'aria-labelledby': ariaLabelledby,
      children,
      ...rest
    },
    ref,
  ) => {
    const isOpen = open ?? visible ?? false;
    const [shouldRender, setShouldRender] = useState(isOpen);
    const [entered, setEntered] = useState(isOpen);
    const containerRef = useRef<HTMLDivElement>(null);
    const rootRef = useMemo(() => mergeRefs(ref, containerRef), [ref]);
    const panelRef = useRef<HTMLDivElement>(null);
    const resolvedZIndex = useResolvedOverlayZIndex(zIndex);

    useEffect(() => {
      if (isOpen) {
        setShouldRender(true);
      }
    }, [isOpen]);

    // Mounted off-screen first, then slid in a frame later, so the transition runs.
    useEffect(() => {
      if (isOpen && shouldRender && !entered) {
        const raf = requestAnimationFrame(() => setEntered(true));
        return () => cancelAnimationFrame(raf);
      }
      if (!isOpen && entered) {
        setEntered(false);
      }
      return undefined;
    }, [isOpen, shouldRender, entered]);

    useFocusTrap(containerRef, isOpen && mask, { initialFocus: panelRef });
    useRegisteredOverlay(isOpen, onClose, containerRef);

    const handleTransitionEnd = (event: TransitionEvent<HTMLDivElement>) => {
      if (
        event.target !== event.currentTarget ||
        event.propertyName !== 'transform'
      ) {
        return;
      }
      afterVisibleChange?.(isOpen);
      if (!isOpen && destroyOnClose) {
        setShouldRender(false);
      }
    };

    const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
      if (keyboard && event.key === 'Escape') {
        event.stopPropagation();
        onClose?.(event);
      }
    };

    if (!shouldRender) {
      return null;
    }

    const isInline = getContainer === false;
    const content = (
      <OverlayZIndexProvider value={resolvedZIndex}>
        <DrawerRoot
          {...rest}
          ref={rootRef}
          className={rootClassName(placement, entered, className)}
          style={style}
          $inline={isInline}
          $zIndex={resolvedZIndex}
          data-visible={entered}
          tabIndex={-1}
          onKeyDown={handleKeyDown}
        >
          {mask && (
            <Scrim
              className="ds-drawer-mask"
              onClick={(event) => maskClosable && onClose?.(event)}
            />
          )}
          <DrawerContentWrapper
            ref={panelRef}
            className={PANEL_CLASS_NAME}
            $placement={placement}
            $open={entered}
            $width={width}
            $height={height}
            role="dialog"
            aria-modal={mask ? true : undefined}
            aria-label={dialogLabel({
              'aria-label': ariaLabel,
              'aria-labelledby': ariaLabelledby,
              title,
            })}
            aria-labelledby={ariaLabelledby}
            tabIndex={-1}
            onTransitionEnd={handleTransitionEnd}
          >
            <S.PanelSurface kind="modal" className={BODY_CLASS_NAME}>
              {children}
            </S.PanelSurface>
          </DrawerContentWrapper>
        </DrawerRoot>
      </OverlayZIndexProvider>
    );

    if (isInline) {
      return content;
    }
    const container =
      (typeof getContainer === 'function' ? getContainer() : undefined) ??
      document.body;
    return createPortal(content, container);
  },
);
NucleonPanelDrawer.displayName = 'NucleonPanelDrawer';

/**
 * Drawer under `design="nucleon"`. MAPPING in NucleonDrawer.map.ts lists where every prop goes.
 */
export const NucleonDrawer = forwardRef<HTMLDivElement, DrawerProps>(
  (props, ref) => {
    const { placement = 'right' } = props;
    if (placement !== 'right') {
      designCompatWarning(
        'ds-drawer',
        'placement',
        `${placement} has no Nucleon drawer; it opens at the right edge`,
      );
    }
    return isModalDrawer(props) ? (
      <NucleonModalDrawer {...props} ref={ref} />
    ) : (
      <NucleonPanelDrawer {...props} ref={ref} />
    );
  },
);
NucleonDrawer.displayName = 'NucleonDrawer';
