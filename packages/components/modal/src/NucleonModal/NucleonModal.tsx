import '@synerise/nucleon/Dialog/styles';
import '@synerise/nucleon/Surface/styles';

import React, {
  type CSSProperties,
  forwardRef,
  type MouseEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { useIntl } from 'react-intl';

import Button from '@synerise/ds-button';
import {
  createOverlayCloseEvent,
  designCompatWarning,
  OverlayZIndexProvider,
  registerOverlay,
  useLayerContainer,
  useOverlayZIndex,
  useResolvedOverlayZIndex,
} from '@synerise/ds-core';
import Icon, { CloseM } from '@synerise/ds-icon';
import Tabs from '@synerise/ds-tabs';
import { useLatestRef } from '@synerise/ds-utils';
import Dialog, {
  DialogBody,
  DialogContent,
  DialogFooter,
  DialogHeader,
  type DialogProps,
} from '@synerise/nucleon/Dialog';
import { SurfaceSection } from '@synerise/nucleon/Surface';

import type { ModalProps, ModalRef } from '../Modal.types';
import { compatNotes, geometryFor, maxHeightFor } from './NucleonModal.map';
import * as S from './NucleonModal.styles';
import { NucleonFooterButtons } from './NucleonModalFooter';

type CancelEvent = MouseEvent<HTMLElement>;
type OpenChange = NonNullable<DialogProps['onOpenChange']>;

/** The close requests that run the legacy cancel path; Base UI's other reasons do not apply here. */
const CLOSE_REQUESTS = new Set(['escape-key', 'outside-press', 'close-press']);

const isThenable = (value: unknown): value is PromiseLike<unknown> =>
  !!value && typeof (value as { then?: unknown }).then === 'function';

/**
 * ds-modal under `design="nucleon"`: Nucleon's Dialog. Visibility follows `open` as the legacy
 * wrapper's did, and every close request (×, Escape, the scrim, `closeAllOverlays`) runs the legacy
 * cancel path: `onCancel`, awaited, or a self-close when there is none.
 */
export const NucleonModal = forwardRef<ModalRef, ModalProps>(
  (
    {
      open,
      afterClose,
      getContainer,
      destroyOnClose,
      children,
      size,
      maxViewportHeight,
      headerActions,
      blank,
      titleContainerStyle,
      title,
      description,
      headerTabProps,
      headerBottomBar,
      CustomFooterButton,
      prefix,
      infix,
      suffix,
      onOk,
      onCancel,
      texts,
      okButton,
      okButtonProps,
      cancelButton,
      cancelButtonProps,
      cancelText,
      okText,
      okType,
      bodyBackground,
      bodyFullWidth,
      footer,
      bodyStyle,
      disableScrollbar,
      bodyScrollRef,
      closable = true,
      maskClosable = true,
      centered,
      ariaLabel,
      closeButtonAriaLabel,
      initialFocusRef,
      zIndex,
      className,
      style,
      ...rest
    },
    ref,
  ) => {
    const { formatMessage } = useIntl();
    const [isOpen, setIsOpen] = useState(Boolean(open));
    const [cancelAttempts, setCancelAttempts] = useState(0);
    // Tracks `open` so afterClose fires only on true → false, as legacy.
    const prevOpenRef = useRef(open);
    const afterCloseRef = useLatestRef(afterClose);
    const popupRef = useRef<HTMLDivElement | null>(null);
    const viewportRef = useRef<HTMLDivElement | null>(null);
    const bodyAnchorRef = useRef<HTMLElement | null>(
      typeof document === 'undefined' ? null : document.body,
    );

    useEffect(() => {
      setIsOpen(Boolean(open));
      if (!open && prevOpenRef.current) {
        afterCloseRef.current?.();
      }
      prevOpenRef.current = open;
    }, [open, afterCloseRef]);

    useEffect(() => {
      for (const note of compatNotes({
        size,
        centered,
        bodyBackground,
        disableScrollbar,
        destroyOnClose,
      })) {
        designCompatWarning('ds-modal', note.prop, note.message);
      }
    }, [size, centered, bodyBackground, disableScrollbar, destroyOnClose]);

    const closeModal = () => {
      if (isOpen) {
        afterCloseRef.current?.();
      }
      setIsOpen(false);
    };

    const handleCancel = async (event: CancelEvent) => {
      if (!onCancel) {
        closeModal();
        return;
      }
      const result = onCancel(event);
      if (isThenable(result)) {
        await result;
      }
      // Visibility belongs to `open`; a refused close re-registers the overlay (see below).
      setCancelAttempts((attempts) => attempts + 1);
    };

    const handleOk = (event: CancelEvent) => {
      onOk?.(event);
    };

    const canEscape = closable && Boolean(onCancel);
    const handleOpenChange: OpenChange = (nextOpen, details) => {
      if (nextOpen || !CLOSE_REQUESTS.has(details.reason)) {
        return;
      }
      if (details.reason === 'escape-key' && !canEscape) {
        return;
      }
      if (details.reason === 'outside-press' && !maskClosable) {
        return;
      }
      handleCancel(details.event as unknown as CancelEvent);
    };

    // In the overlay registry while open, so closeAllOverlays() runs the same cancel path. A sweep
    // retires the entry; a refused close (the modal stays open) registers it again.
    const handleCancelRef = useLatestRef(handleCancel);
    // biome-ignore lint/correctness/useExhaustiveDependencies: cancelAttempts is the re-registration trigger, not a value the effect reads
    useEffect(() => {
      if (!isOpen) {
        return undefined;
      }
      return registerOverlay({
        kind: 'modal',
        close: () =>
          handleCancelRef.current(
            createOverlayCloseEvent<CancelEvent>(popupRef.current),
          ),
      });
    }, [isOpen, cancelAttempts, handleCancelRef]);

    // An explicit zIndex, or an enclosing modal or drawer, puts the dialog in a host one step above;
    // otherwise it keeps the design bridge's lift (zindex-modal).
    const enclosingZIndex = useOverlayZIndex();
    const resolvedZIndex = useResolvedOverlayZIndex(zIndex);
    const container = useLayerContainer({
      layer: 'dialog',
      zIndex:
        zIndex !== undefined || enclosingZIndex !== undefined
          ? resolvedZIndex
          : undefined,
      getPopupContainer: getContainer ? () => getContainer() : undefined,
      anchorRef: bodyAnchorRef,
    });

    // The host (or getContainer's node) exists only after a commit, and Base UI reads the portal
    // container once: an open dialog waits one layout pass for it rather than mounting in the body.
    const [containerNode, setContainerNode] = useState<HTMLElement | null>(
      null,
    );
    useLayoutEffect(() => {
      setContainerNode(container?.current ?? null);
    });
    const isContainerPending = container !== undefined && !containerNode;

    const setViewport = useCallback(
      (node: HTMLDivElement | null) => {
        viewportRef.current = node;
        if (bodyScrollRef) {
          bodyScrollRef.current = node;
        }
      },
      [bodyScrollRef],
    );

    useImperativeHandle(ref, () => ({
      scrollToTop: () => viewportRef.current?.scrollTo(0, 0),
      scrollToBottom: () => {
        const viewport = viewportRef.current;
        viewport?.scrollTo(0, viewport.scrollHeight);
      },
    }));

    const { placement, width } = geometryFor({ size, blank, centered });
    const maxHeight = maxHeightFor(maxViewportHeight);
    const isCloseShown = closable && Boolean(onCancel);
    const closeButton = isCloseShown ? (
      <Button
        mode="single-icon"
        type="ghost"
        data-testid="modal-close"
        className="close-modal"
        aria-label={
          closeButtonAriaLabel ??
          formatMessage({ id: 'DS.MODAL.CLOSE', defaultMessage: 'Close' })
        }
        onClick={handleCancel}
      >
        <Icon component={<CloseM />} />
      </Button>
    ) : null;
    const headerClose = blank ? null : closeButton;
    const hasHeaderActions = Boolean(headerActions) || Boolean(headerClose);

    const popupClassName = [
      'ds-modal',
      'ds-modal-dialog',
      size === 'fullScreen' && 'ds-modal-fullscreen',
      className,
    ]
      .filter(Boolean)
      .join(' ');
    const popupStyle: CSSProperties | undefined =
      maxHeight === undefined ? style : { ...style, maxHeight };
    const bodySectionStyle: CSSProperties | undefined = bodyFullWidth
      ? { padding: 0, ...bodyStyle }
      : bodyStyle;

    let footerSection: ReactNode = null;
    if (footer) {
      footerSection = <DialogFooter>{footer}</DialogFooter>;
    } else if (footer !== null) {
      footerSection = (
        <DialogFooter data-testid="modal-footer">
          <NucleonFooterButtons
            CustomFooterButton={CustomFooterButton}
            prefix={prefix}
            infix={infix}
            suffix={suffix}
            onOk={onOk ? handleOk : undefined}
            onCancel={onCancel ? handleCancel : undefined}
            texts={texts}
            okButton={okButton}
            okButtonProps={okButtonProps}
            cancelButton={cancelButton}
            cancelButtonProps={cancelButtonProps}
            cancelText={cancelText}
            okText={okText}
            okType={okType}
          />
        </DialogFooter>
      );
    }

    return (
      <Dialog
        isOpen={isOpen && !isContainerPending}
        onOpenChange={handleOpenChange}
        isScrimClickIgnored={placement === 'prompt' && !maskClosable}
      >
        <DialogContent
          data-testid="ds-modal"
          data-visible="true"
          {...rest}
          ref={popupRef}
          placement={placement}
          {...(width !== undefined && { width })}
          {...(containerNode && { container: containerNode })}
          {...(!title && ariaLabel && { 'aria-label': ariaLabel })}
          initialFocus={initialFocusRef ?? popupRef}
          isPointerDismissable={maskClosable}
          hasCloseButton={false}
          className={popupClassName}
          style={popupStyle}
        >
          <OverlayZIndexProvider value={resolvedZIndex}>
            {blank && closeButton && (
              <S.CornerClose>{closeButton}</S.CornerClose>
            )}
            {(title || description) && (
              <DialogHeader
                data-testid="modal-title"
                title={title}
                description={description}
                style={titleContainerStyle}
                actions={
                  hasHeaderActions ? (
                    <>
                      {headerActions}
                      {headerClose}
                    </>
                  ) : undefined
                }
              />
            )}
            {headerTabProps && (
              <SurfaceSection size="sm">
                <Tabs {...headerTabProps} />
              </SurfaceSection>
            )}
            {headerBottomBar && (
              <SurfaceSection size="sm">{headerBottomBar}</SurfaceSection>
            )}
            <DialogBody viewportRef={setViewport} style={bodySectionStyle}>
              {children}
            </DialogBody>
            {footerSection}
          </OverlayZIndexProvider>
        </DialogContent>
      </Dialog>
    );
  },
);

NucleonModal.displayName = 'NucleonModal';
