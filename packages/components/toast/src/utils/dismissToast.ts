import toast from 'react-hot-toast';

import { getToasterDesign } from '@synerise/ds-core';
import { toast as nucleonToast } from '@synerise/nucleon/Toast';

/** Closes one toast, animated, or every toast without an id. */
export const dismissToast = (toastId?: string, toasterId?: string): void => {
  if (getToasterDesign() === 'nucleon') {
    nucleonToast.close(toastId);
    return;
  }
  toast.dismiss(toastId, toasterId);
};
