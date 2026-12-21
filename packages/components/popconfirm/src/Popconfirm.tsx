import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import ConfirmMessage from './ConfirmMessage/ConfirmMessage';
import LegacyPopconfirm from './LegacyPopconfirm';
import NucleonPopconfirm from './NucleonPopconfirm/NucleonPopconfirm';
import type { PopconfirmProps, PopconfirmType } from './Popconfirm.types';

/**
 * Renders the legacy popconfirm, or its Nucleon adapter (a Nucleon Popover) under
 * `DSProvider design="nucleon"`. In both the ref is the trigger element.
 */
const PopconfirmRoot = forwardRef<HTMLElement, PopconfirmProps>((props, ref) =>
  useDesign() === 'nucleon' ? (
    <NucleonPopconfirm {...props} ref={ref} />
  ) : (
    <LegacyPopconfirm {...props} ref={ref} />
  ),
);

PopconfirmRoot.displayName = 'Popconfirm';

const Popconfirm = PopconfirmRoot as PopconfirmType;

/**
 * @deprecated - use named import instead
 *
 * import { ConfirmMessage } from @synerise/ds-popconfirm
 */
Popconfirm.ConfirmMessage = ConfirmMessage;

export default Popconfirm;
