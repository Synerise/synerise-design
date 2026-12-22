import toast from 'react-hot-toast';

import { getToasterDesign } from '@synerise/ds-core';
import { toast as nucleonToast } from '@synerise/nucleon/Toast';

/**
 * Removes one toast, or every toast without an id: at once under react-hot-toast; Nucleon's stack
 * animates it out.
 */
export const removeToast = (toastId?: string, toasterId?: string): void => {
  if (getToasterDesign() === 'nucleon') {
    nucleonToast.close(toastId);
    return;
  }
  toast.remove(toastId, toasterId);
};
