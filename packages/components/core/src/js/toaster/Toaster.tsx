import React, { useEffect, useLayoutEffect } from 'react';
import { Toaster as BaseToaster } from 'react-hot-toast';

import { useDesign } from '../DSProvider/ThemeProvider/DesignContext';
import { useToaster } from './hooks/useToaster';
import { NucleonToaster } from './nucleon/NucleonToaster';
import { claimToaster } from './toasterClaim';

const useIsomorphicLayoutEffect =
  typeof window === 'undefined' ? useEffect : useLayoutEffect;

const LegacyToaster = () => {
  const { options } = useToaster();
  return <BaseToaster {...options} />;
};

/**
 * The toast stack of the design in effect. Claimed in a layout effect, so a toast shown from a
 * child's mount effect already goes to it.
 */
export const Toaster = () => {
  const design = useDesign();
  useIsomorphicLayoutEffect(() => claimToaster(design), [design]);
  return design === 'nucleon' ? <NucleonToaster /> : <LegacyToaster />;
};
