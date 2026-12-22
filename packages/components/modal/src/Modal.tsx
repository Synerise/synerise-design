import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import LegacyModal from './LegacyModal';
import type { ModalProps, ModalRef } from './Modal.types';
import { NucleonModal } from './NucleonModal/NucleonModal';

/** Modal in the document's design: the legacy modal, or Nucleon's Dialog under `design="nucleon"`. */
export const Modal = forwardRef<ModalRef, ModalProps>((props, ref) =>
  useDesign() === 'nucleon' ? (
    <NucleonModal {...props} ref={ref} />
  ) : (
    <LegacyModal {...props} ref={ref} />
  ),
);

Modal.displayName = 'Modal';

export default Modal;
