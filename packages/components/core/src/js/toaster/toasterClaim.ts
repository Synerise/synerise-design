import type { Design } from '../DSProvider/ThemeProvider/DesignContext';

type ToasterClaim = { design: Design };

const claims: ToasterClaim[] = [];

/**
 * Records that a toaster of `design` is mounted and returns its release. The first toaster mounted
 * shows the toasts, as Nucleon's ToastProvider decides between several.
 */
export const claimToaster = (design: Design): (() => void) => {
  const claim = { design };
  claims.push(claim);
  return () => {
    const index = claims.indexOf(claim);
    if (index !== -1) {
      claims.splice(index, 1);
    }
  };
};

/**
 * The design of the toaster that shows the toasts, `undefined` while none is mounted. ds-toast reads
 * it on every call, outside React, to send a toast to the toaster that will draw it.
 */
export const getToasterDesign = (): Design | undefined => claims[0]?.design;
