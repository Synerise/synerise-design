import '@synerise/nucleon/Button/styles';
import '@synerise/nucleon/Popover/styles';
import '@synerise/nucleon/Text/styles';

import { useMergeRefs } from '@floating-ui/react';
import React, {
  forwardRef,
  isValidElement,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { useIntl } from 'react-intl';

import Button from '@synerise/ds-button';
import Carousel from '@synerise/ds-carousel';
import {
  designCompatWarning,
  LegacyDesignScope,
  registerOverlay,
  toNucleonIcon,
  toNucleonPosition,
  useLayerContainer,
} from '@synerise/ds-core';
import { Button as NucleonButton } from '@synerise/nucleon/Button';
import {
  Popover,
  PopoverBody,
  PopoverClose,
  PopoverContent,
  PopoverFooter,
  PopoverHeader,
  PopoverTrigger,
} from '@synerise/nucleon/Popover';
import { Text } from '@synerise/nucleon/Text';

import type { PopconfirmProps } from '../Popconfirm.types';
import {
  CONTENT_TEST_ID,
  guessNativeButton,
  hasNode,
  layerClassName,
  type OpenChangeReason,
  openChangeAction,
  opensOnPress,
  pressOnlyTriggers,
  splitOverlayStyle,
  TRIGGER_TEST_ID,
} from './NucleonPopconfirm.map';
import * as S from './NucleonPopconfirm.styles';

const OWNER = 'ds-popconfirm';
const LEGACY_DEFAULT_PLACEMENT = 'top';

const NucleonPopconfirm = forwardRef<HTMLElement, PopconfirmProps>(
  (
    {
      icon,
      title,
      description,
      images,
      imagesAutoplay,
      imagesAutoplaySpeed = 5000,
      withLink,
      closeIcon,
      titlePadding: _titlePadding,
      onCancel,
      cancelButtonProps,
      onConfirm,
      okButtonProps,
      okType = 'primary',
      hideButtons,
      cancelText,
      okText,
      buttonsAlign,
      disabled,
      staticVisible,
      children,
      open,
      onOpenChange,
      trigger = 'click',
      asChild = true,
      placement = LEGACY_DEFAULT_PLACEMENT,
      overlayClassName,
      overlayStyle,
      zIndex,
      getPopupContainer,
      offsetConfig,
      flipConfig,
      shiftConfig,
    },
    ref,
  ) => {
    const intl = useIntl();
    const triggerRef = useRef<HTMLElement | null>(null);
    const mergedTriggerRef = useMergeRefs([ref, triggerRef]);
    const container = useLayerContainer({
      layer: 'popup',
      zIndex,
      getPopupContainer,
      anchorRef: triggerRef,
    });

    // The legacy state: `open` syncs false → true only; closing is the popconfirm's own.
    const [isOpen, setIsOpen] = useState<boolean | undefined>(undefined);
    useEffect(() => {
      if (!isOpen && open) {
        setIsOpen(open);
      }
    }, [isOpen, open]);

    const close = () => {
      setIsOpen(false);
      onOpenChange?.(false);
    };
    const closeRef = useRef(close);
    closeRef.current = close;
    useEffect(() => {
      if (!isOpen) {
        return undefined;
      }
      return registerOverlay({
        kind: 'popconfirm',
        close: () => closeRef.current(),
      });
    }, [isOpen]);

    const triggerElement =
      asChild && isValidElement(children) ? (
        children
      ) : (
        <S.Trigger>{children}</S.Trigger>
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

    const { position, dropped } = toNucleonPosition({
      placement,
      offsetConfig,
    });
    const { width, style } = splitOverlayStyle(overlayStyle);
    const pressOpens = opensOnPress(trigger);

    useEffect(() => {
      for (const prop of dropped) {
        designCompatWarning(OWNER, prop, `this ${prop} has no Nucleon form`);
      }
      for (const kind of pressOnlyTriggers(trigger)) {
        designCompatWarning(
          OWNER,
          `trigger="${kind}"`,
          'a Nucleon Popover opens on press only',
        );
      }
      if (buttonsAlign === 'left') {
        designCompatWarning(
          OWNER,
          'buttonsAlign',
          'the footer keeps its buttons at the end',
        );
      }
      if (flipConfig || shiftConfig) {
        designCompatWarning(
          OWNER,
          'flipConfig / shiftConfig',
          'the layer keeps itself in view',
        );
      }
    });

    if (disabled) {
      return <>{children}</>;
    }

    const handleOpenChange = (
      nextOpen: boolean,
      details: { reason: OpenChangeReason },
    ) => {
      const action = openChangeAction(details.reason, {
        pressOpens,
        staticVisible,
      });
      if (action === 'ignore') {
        return;
      }
      setIsOpen(nextOpen);
      if (action === 'update') {
        onOpenChange?.(nextOpen);
      }
    };

    const closeButton = hasNode(closeIcon) && (
      <PopoverClose
        render={
          <NucleonButton
            variant="ghost"
            size="icon-sm"
            aria-label={intl.formatMessage({
              id: 'DS.POPCONFIRM.CLOSE',
              defaultMessage: 'Close',
            })}
          />
        }
      >
        {toNucleonIcon(closeIcon, OWNER)}
      </PopoverClose>
    );
    const hasHeader = hasNode(title) || hasNode(icon) || closeButton;
    const carousel = Boolean(images?.length) && (
      <LegacyDesignScope>
        <Carousel
          autoplay={imagesAutoplay}
          autoplaySpeed={imagesAutoplaySpeed}
          effect="fade"
        >
          {images?.map((image) => (
            <S.Image key={image} src={image} alt="" />
          ))}
        </Carousel>
      </LegacyDesignScope>
    );
    const hasBody = hasNode(description) || hasNode(withLink) || carousel;

    return (
      <Popover isOpen={Boolean(isOpen)} onOpenChange={handleOpenChange}>
        <PopoverTrigger
          ref={mergedTriggerRef}
          render={triggerElement}
          isCustomElement={!isNativeButton}
          data-testid={TRIGGER_TEST_ID}
          data-popover-trigger="true"
        />
        <PopoverContent
          {...position}
          container={container}
          width={width}
          className={layerClassName(overlayClassName)}
          style={style}
          data-testid={CONTENT_TEST_ID}
          data-popover-content="true"
        >
          {hasHeader && (
            <PopoverHeader
              title={title}
              icon={hasNode(icon) ? toNucleonIcon(icon, OWNER) : undefined}
              actions={closeButton}
            />
          )}
          {/* Nucleon always lays a popover out with a body: a question alone keeps an empty one, so
              the title does not sit on the footer's edge. */}
          {!hasBody && <PopoverBody />}
          {hasBody && (
            <PopoverBody>
              {typeof description === 'string' &&
              !hasNode(withLink) &&
              !carousel ? (
                description
              ) : (
                <>
                  {hasNode(description) && (
                    <Text size="sm" tone="muted" render={<div />}>
                      {description}
                    </Text>
                  )}
                  {hasNode(withLink) && (
                    <Text size="sm" render={<div />}>
                      {withLink}
                    </Text>
                  )}
                  {carousel}
                </>
              )}
            </PopoverBody>
          )}
          {!hideButtons && (
            <PopoverFooter>
              <Button
                type="secondary"
                {...cancelButtonProps}
                onClick={(event) => {
                  onCancel?.(event);
                  setIsOpen(false);
                  cancelButtonProps?.onClick?.(event);
                }}
              >
                {cancelText}
              </Button>
              <Button
                type={okType}
                {...okButtonProps}
                onClick={(event) => {
                  onConfirm?.(event);
                  setIsOpen(false);
                  okButtonProps?.onClick?.(event);
                }}
              >
                {okText}
              </Button>
            </PopoverFooter>
          )}
        </PopoverContent>
      </Popover>
    );
  },
);

NucleonPopconfirm.displayName = 'NucleonPopconfirm';

export default NucleonPopconfirm;
