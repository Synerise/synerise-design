import React, { useCallback, useEffect, useMemo } from 'react';
import toast from 'react-hot-toast';

import Icon, { AngleDownS, CloseM } from '@synerise/ds-icon';

import { ICONS } from './constants';
import * as S from './Toast.styles';
import type {
  ShowToastProps,
  ToastCustomisationOptions,
  ToastProps,
  ToastType,
} from './Toast.types';

export const LegacyToast = ({
  type,
  message,
  description,
  expander,
  expandedContent,
  withClose,
  customIcon,
  expanded,
  onExpand,
  onCloseClick,
  onDismiss,
  button,
  toastId,
  show = true,
  ...htmlAttributes
}: ToastProps) => {
  const hasToastContent = button || description || expandedContent;
  const toastContent = hasToastContent && (
    <S.AlertContent
      hasBottomMargin={Boolean(
        button || description || (expandedContent && expanded),
      )}
    >
      {description && (
        <S.AlertDescription
          expandedContent={!!expandedContent}
          button={!!button}
        >
          {description}
        </S.AlertDescription>
      )}
      {expandedContent && (
        <S.ListWrapper description={description} visible={expanded}>
          {expandedContent}
        </S.ListWrapper>
      )}
      {button}
    </S.AlertContent>
  );

  const iconComponentForType = useMemo(() => {
    return ICONS[type];
  }, [type]);

  const expandContent = useCallback(() => {
    onExpand && onExpand(!expanded);
  }, [onExpand, expanded]);

  const handleCloseClick = () => {
    onCloseClick?.();
    if (toastId) {
      toast.dismiss(toastId);
    }
  };

  useEffect(() => {
    return () => {
      onDismiss?.();
    };
  }, []);

  return (
    <S.AnimationContainer $show={show}>
      <S.Container toastType={type} data-toastType={type} {...htmlAttributes}>
        <S.IconWrapper>
          {customIcon || <Icon component={iconComponentForType} />}
        </S.IconWrapper>

        <S.WrapperSectionMessage>
          <S.AlertMessage
            noToastContent={!hasToastContent}
            hasClose={!!withClose}
            hasExpander={!!expander}
          >
            {message}
          </S.AlertMessage>

          <S.ButtonWrapper>
            {expander && (
              <S.IconExpanderWrapper
                onClick={expandContent}
                expanded={expanded}
              >
                <Icon component={<AngleDownS />} size={24} />
              </S.IconExpanderWrapper>
            )}
            {withClose && (
              <S.IconCloseWrapper onClick={handleCloseClick}>
                <Icon component={<CloseM />} />
              </S.IconCloseWrapper>
            )}
          </S.ButtonWrapper>

          {toastContent}
        </S.WrapperSectionMessage>
      </S.Container>
    </S.AnimationContainer>
  );
};

/** showToast under react-hot-toast's Toaster (the legacy design, or no toaster mounted). */
export const showLegacyToast = (
  type: ToastType,
  props: ShowToastProps,
  options: ToastCustomisationOptions | undefined,
  toastId: string,
) =>
  toast.custom(
    (t) => (
      <LegacyToast {...props} toastId={toastId} type={type} show={t.visible} />
    ),
    {
      ...options,
      id: toastId,
    },
  );
