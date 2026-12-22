import '@synerise/nucleon/Toast/styles';
import React, { forwardRef, useEffect, useRef } from 'react';
import { useIntl } from 'react-intl';

import { designCompatWarning } from '@synerise/ds-core';
import { ToastCard, toast } from '@synerise/nucleon/Toast';

import type {
  ShowToastProps,
  ToastCustomisationOptions,
  ToastProps,
  ToastType,
} from '../Toast.types';
import { dismissToast } from '../utils/dismissToast';
import {
  mapShowToast,
  type ToastNote,
  toNucleonTone,
  toToastDescription,
  toToastIcon,
} from './NucleonToast.map';

const warn = (notes: ToastNote[]) => {
  for (const { prop, message } of notes) {
    designCompatWarning('ds-toast', prop, message);
  }
};

/** showToast under a Nucleon toaster: the toast goes to Nucleon's stack; returns its id. */
export const showNucleonToast = (
  type: ToastType,
  props: ShowToastProps,
  options: ToastCustomisationOptions | undefined,
  id: string,
): string => {
  const { message, notes } = mapShowToast(type, props, options, id);
  warn(notes);
  return toast.show(message);
};

/**
 * `<Toast>` rendered in place under Nucleon: Nucleon's ToastCard, the look without the stack.
 */
export const NucleonToast = forwardRef<HTMLDivElement, ToastProps>(
  (
    {
      type,
      message,
      description,
      customIcon,
      expander,
      expandedContent,
      withClose,
      button,
      expanded,
      show = true,
      onExpand,
      onCloseClick,
      onDismiss,
      toastId,
      className,
      ...htmlAttributes
    },
    ref,
  ) => {
    const intl = useIntl();
    const onDismissRef = useRef(onDismiss);
    onDismissRef.current = onDismiss;
    // Legacy called onDismiss when the card left the page.
    useEffect(() => () => onDismissRef.current?.(), []);

    const { icon, notes } = toToastIcon(customIcon);
    if (expander || onExpand) {
      notes.push({
        prop: 'expander',
        message:
          'Nucleon toasts do not expand; expandedContent shows while expanded is true.',
      });
    }
    warn(notes);

    if (!show) {
      return null;
    }
    const shownDescription = toToastDescription([
      description,
      expanded && expandedContent,
    ]);
    const handleClose = () => {
      onCloseClick?.();
      if (toastId) {
        dismissToast(toastId);
      }
    };
    return (
      <ToastCard
        ref={ref}
        tone={toNucleonTone(type)}
        title={message ?? null}
        closeLabel={intl.formatMessage({
          id: 'DS.TOAST.CLOSE',
          defaultMessage: 'Close',
        })}
        className={className ? `ds-toast ${className}` : 'ds-toast'}
        data-toasttype={type}
        {...(icon && { icon })}
        {...(shownDescription !== undefined && {
          description: shownDescription,
        })}
        {...(button !== undefined && button !== null && { action: button })}
        {...(withClose && { onClose: handleClose })}
        {...htmlAttributes}
      />
    );
  },
);
NucleonToast.displayName = 'NucleonToast';
