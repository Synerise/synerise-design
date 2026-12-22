import '@synerise/nucleon/Description/styles';
import '@synerise/nucleon/Popup/styles';
import '@synerise/nucleon/Separator/styles';
import '@synerise/nucleon/Surface/styles';

import { FloatingList } from '@floating-ui/react';
import React, {
  isValidElement,
  type KeyboardEvent,
  type MouseEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';

import {
  DropdownContextProvider,
  designCompatWarning,
  isLegacyIcon,
  registerOverlay,
  toNucleonPosition,
  useLayerContainer,
} from '@synerise/ds-core';
import { getPopupContainer as getPopupContainerDefault } from '@synerise/ds-utils';
import { Description } from '@synerise/nucleon/Description';
import { Popup, PopupContent, PopupTrigger } from '@synerise/nucleon/Popup';
import { Separator } from '@synerise/nucleon/Separator';
import { SurfaceSection } from '@synerise/nucleon/Surface';

import type { DropdownProps } from '../Dropdown.types';
import { useDropdownVisibility } from '../hooks/useDropdownVisibility';
import LegacyDropdown from '../LegacyDropdown';
import { isSplitFooter } from '../utils/isSplitFooter';
import {
  closingItemSelector,
  dropdownFallbackReason,
  droppedPopoverNotes,
  isDismissal,
  type Note,
  type OpenChangeReason,
  testIds,
  toWidth,
} from './NucleonDropdown.map';
import * as S from './NucleonDropdown.styles';
import { WrapperTrigger } from './WrapperTrigger';

const OWNER = 'ds-dropdown';
const LEGACY_DEFAULT_PLACEMENT = 'bottomLeft';

/** The keys that move focus over the rows, as legacy's list navigation. */
const NAVIGATION_KEYS = ['ArrowDown', 'ArrowUp', 'Home', 'End'];

const guessNativeButton = (trigger: unknown) =>
  isValidElement(trigger) &&
  (typeof trigger.type === 'string'
    ? trigger.type === 'button'
    : !isLegacyIcon(trigger));

const isFocusable = (element: HTMLElement | null): element is HTMLElement =>
  Boolean(element?.isConnected) &&
  element?.getAttribute('aria-disabled') !== 'true';

/** The row to focus for a navigation key, from the one that has the focus. */
const nextRow = (rows: HTMLElement[], key: string): number => {
  const current = rows.indexOf(document.activeElement as HTMLElement);
  if (key === 'Home') {
    return 0;
  }
  if (key === 'End') {
    return rows.length - 1;
  }
  if (current === -1) {
    return key === 'ArrowDown' ? 0 : rows.length - 1;
  }
  const step = key === 'ArrowDown' ? 1 : -1;
  return (current + step + rows.length) % rows.length;
};

const useNotes = (notes: Note[]) => {
  const key = notes.map((note) => note.prop).join('|');
  const notesRef = useRef(notes);
  notesRef.current = notes;
  useEffect(() => {
    if (!key) {
      return;
    }
    for (const note of notesRef.current) {
      designCompatWarning(OWNER, note.prop, note.message);
    }
  }, [key]);
};

/**
 * `Dropdown` under `design="nucleon"`: a Nucleon Popup (a `menu` surface) around the caller's
 * overlay. Its overlay is any content, so it is not a Base UI Menu; the list context legacy rows
 * read stays inside it.
 */
export const NucleonDropdown = (props: DropdownProps) => {
  const fallback = dropdownFallbackReason(props);
  useNotes(fallback ? [fallback] : droppedPopoverNotes(props.popoverProps));
  if (fallback) {
    // Legacy renders only ds-popover (legacy in both designs) and its own styled boxes, so the
    // caller's trigger and overlay keep the outer design without a LegacyDesignScope.
    return <LegacyDropdown {...props} />;
  }
  return <NucleonDropdownPopup {...props} />;
};

const NucleonDropdownPopup = ({
  hideOnItemClick,
  placement = LEGACY_DEFAULT_PLACEMENT,
  dropdownRender,
  open,
  onOpenChange,
  onDismiss,
  overlay,
  size,
  asChild,
  children,
  overlayStyle,
  overlayClassName,
  overlayHTMLAttributes,
  disabled,
  trigger: _trigger,
  destroyPopupOnHide: _destroyPopupOnHide,
  align: _align,
  getPopupContainer = getPopupContainerDefault,
  popoverProps,
  popoverTriggerProps,
  footer,
  ...htmlAttributes
}: DropdownProps) => {
  const { open: isOpen, toggleOpen } = useDropdownVisibility({
    open,
    onOpenChange,
  });
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const layerRef = useRef<HTMLDivElement | null>(null);
  const rowsRef = useRef<Array<HTMLElement | null>>([]);
  const container = useLayerContainer({
    layer: 'popup',
    zIndex: popoverProps?.zIndex,
    getPopupContainer,
    anchorRef: triggerRef,
  });

  const closeRef = useRef(() => toggleOpen(false));
  closeRef.current = () => toggleOpen(false);
  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }
    return registerOverlay({
      kind: 'dropdown',
      close: () => closeRef.current(),
    });
  }, [isOpen]);

  const triggerElement =
    asChild && isValidElement(children) ? (
      children
    ) : (
      <WrapperTrigger>{children}</WrapperTrigger>
    );
  const [isNativeButton, setIsNativeButton] = useState(() =>
    guessNativeButton(triggerElement),
  );
  // Base UI needs to know whether the trigger is a real <button>; a component's element is only
  // known once mounted.
  useLayoutEffect(() => {
    const element = triggerRef.current;
    if (element && (element.tagName === 'BUTTON') !== isNativeButton) {
      setIsNativeButton(element.tagName === 'BUTTON');
    }
  });

  if (disabled) {
    return <>{children}</>;
  }

  const { position } = toNucleonPosition({
    placement,
    offsetConfig: popoverProps?.offsetConfig,
  });
  const width = toWidth(size);
  const ids = testIds(popoverProps?.testId);
  const content = overlay ?? dropdownRender?.();
  const closingSelector = closingItemSelector(hideOnItemClick);

  const focusRow = (key: string) => {
    const rows = rowsRef.current.filter(isFocusable);
    if (rows.length === 0) {
      return false;
    }
    const index = nextRow(rows, key);
    rows[index].focus();
    setActiveIndex(rowsRef.current.indexOf(rows[index]));
    return true;
  };

  const handleLayerKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (NAVIGATION_KEYS.includes(event.key) && focusRow(event.key)) {
      event.preventDefault();
    }
    if (event.key === 'Enter') {
      closeOnItem(event.target);
    }
  };

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    popoverTriggerProps?.onKeyDown?.(event as KeyboardEvent<HTMLSpanElement>);
    if (
      isOpen &&
      (event.key === 'ArrowDown' || event.key === 'ArrowUp') &&
      focusRow(event.key)
    ) {
      event.preventDefault();
    }
  };

  const closeOnItem = (target: EventTarget) => {
    if (!closingSelector || !(target instanceof Element)) {
      return;
    }
    const item = target.closest(closingSelector);
    if (item && layerRef.current?.contains(item)) {
      // After the item's own handler, as legacy.
      setTimeout(() => toggleOpen(false), 0);
    }
  };

  const handleOpenChange = (
    nextOpen: boolean,
    details: { reason: OpenChangeReason; event?: Event },
  ) => {
    toggleOpen(nextOpen);
    if (!nextOpen && isDismissal(details.reason)) {
      onDismiss?.(details.event, details.reason as 'outside-press');
    }
    if (!nextOpen) {
      setActiveIndex(null);
    }
  };

  const { className: attributesClassName, ...overlayAttributes } = {
    ...overlayHTMLAttributes,
    ...htmlAttributes,
  };

  return (
    <Popup
      isOpen={Boolean(isOpen)}
      onOpenChange={handleOpenChange}
      {...(popoverProps?.initialOpen && { isDefaultOpen: true })}
    >
      <PopupTrigger
        {...popoverTriggerProps}
        ref={triggerRef}
        render={triggerElement}
        isCustomElement={!isNativeButton}
        onKeyDown={handleTriggerKeyDown}
        data-popover-trigger="true"
        data-testid={ids.trigger}
      />
      <PopupContent
        {...position}
        ref={layerRef}
        kind="menu"
        container={container}
        isAnchorWidth={width.isAnchorWidth}
        // Legacy never moved focus on open; a keyboard opening does, so ↓ reaches the rows.
        initialFocus={(openType) => openType === 'keyboard'}
        {...(popoverProps?.returnFocus === false && { finalFocus: false })}
        onClick={(event: MouseEvent<HTMLDivElement>) =>
          closeOnItem(event.target)
        }
        onKeyDown={handleLayerKeyDown}
        data-popover-content="true"
        data-popover-dropdown="true"
        data-testid={ids.content}
      >
        {/* The caller's overlay attributes, class and style sit on an inner box, as on legacy's. */}
        <S.Overlay
          {...overlayAttributes}
          className={[overlayClassName, attributesClassName]
            .filter(Boolean)
            .join(' ')}
          style={{ ...width.style, ...overlayStyle }}
        >
          <DropdownContextProvider
            hideOnItemClick={hideOnItemClick}
            activeIndex={activeIndex}
            setIsOpen={toggleOpen}
            isOpen={Boolean(isOpen)}
          >
            <FloatingList elementsRef={rowsRef}>{content}</FloatingList>
          </DropdownContextProvider>
          {footer && (
            <>
              <Separator />
              <SurfaceSection
                size="sm"
                data-testid="ds-dropdown-footer"
                actions={isSplitFooter(footer) ? footer.right : footer}
              >
                {isSplitFooter(footer) && (
                  // The muted note line; a div, since the caller's note may hold buttons.
                  <Description render={<S.FooterNote />}>
                    {footer.left}
                  </Description>
                )}
              </SurfaceSection>
            </>
          )}
        </S.Overlay>
      </PopupContent>
    </Popup>
  );
};

export default NucleonDropdown;
