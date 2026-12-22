import '@synerise/nucleon/Toast/styles';
import React from 'react';
import { useIntl } from 'react-intl';
import { createGlobalStyle } from 'styled-components';

import { ToastProvider } from '@synerise/nucleon/Toast';

import { DESIGN_ATTRIBUTE } from '../../DSProvider/ThemeProvider/designBridge';
import { designCompatWarning } from '../../design/designCompatWarning';
import { useToaster } from '../hooks/useToaster';
import { toNucleonToasterOptions } from './nucleonToasterOptions';

// A legacy containerStyle.zIndex, kept: it replaces the bridge's lift on the viewport.
const ToastLayerStyle = createGlobalStyle<{ $zIndex: string }>`
  :root[${DESIGN_ATTRIBUTE}='nucleon'] [data-slot='toast-viewport'] {
    --nc-toast-z-index: ${({ $zIndex }) => $zIndex};
  }
`;

/** Nucleon's toast stack, fed the legacy toaster options DSProvider holds. */
export const NucleonToaster = () => {
  const { options } = useToaster();
  const intl = useIntl();
  const { timeout, zIndex, dropped } = toNucleonToasterOptions(options);

  if (dropped.length > 0) {
    designCompatWarning(
      'ds-core',
      `toasterProps ${dropped.join(', ')}`,
      'Nucleon draws one stack at the bottom left with its own spacing; these options are ignored.',
    );
  }

  return (
    <>
      {zIndex !== undefined && <ToastLayerStyle $zIndex={zIndex} />}
      <ToastProvider
        {...(timeout !== undefined && { timeout })}
        label={intl.formatMessage({
          id: 'DS.TOAST.NOTIFICATIONS',
          defaultMessage: 'Notifications',
        })}
        closeLabel={intl.formatMessage({
          id: 'DS.TOAST.CLOSE',
          defaultMessage: 'Close',
        })}
      />
    </>
  );
};
