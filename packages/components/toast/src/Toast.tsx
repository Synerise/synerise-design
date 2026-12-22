import React, { forwardRef } from 'react';

import { getToasterDesign, useDesign } from '@synerise/ds-core';
import { generateUuid } from '@synerise/ds-utils';

import { LegacyToast, showLegacyToast } from './LegacyToast';
import { NucleonToast, showNucleonToast } from './NucleonToast/NucleonToast';
import type {
  ShowToastProps,
  ToastCustomisationOptions,
  ToastProps,
  ToastType,
} from './Toast.types';

/**
 * Shows a toast in the stack DSProvider mounted: Nucleon's under a Nucleon toaster, react-hot-toast's
 * otherwise (also while no toaster is mounted, as before). Returns the toast's id.
 */
export const showToast = (
  type: ToastType,
  props: ShowToastProps,
  options?: ToastCustomisationOptions,
): string => {
  const toastId = props.toastId || `toast-${generateUuid()}`;
  return getToasterDesign() === 'nucleon'
    ? showNucleonToast(type, props, options, toastId)
    : showLegacyToast(type, props, options, toastId);
};

// Only the Nucleon card takes the ref: the legacy Toast never forwarded one.
const ToastComponent = forwardRef<HTMLDivElement, ToastProps>((props, ref) => {
  const design = useDesign();
  return design === 'nucleon' ? (
    <NucleonToast {...props} ref={ref} />
  ) : (
    <LegacyToast {...props} />
  );
});
ToastComponent.displayName = 'Toast';

export const Toast = Object.assign(ToastComponent, {
  success: (props: ShowToastProps, options?: ToastCustomisationOptions) =>
    showToast('success', props, options),
  error: (props: ShowToastProps, options?: ToastCustomisationOptions) =>
    showToast('negative', props, options),
  info: (props: ShowToastProps, options?: ToastCustomisationOptions) =>
    showToast('informative', props, options),
  warning: (props: ShowToastProps, options?: ToastCustomisationOptions) =>
    showToast('warning', props, options),
});
