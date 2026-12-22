import React from 'react';

import { useDesign } from '@synerise/ds-core';

import { ModalFooter as LegacyModalFooter } from './Elements/ModalFooter';
import type { ModalFooterProps } from './Modal.types';
import { NucleonModalFooter } from './NucleonModal/NucleonModalFooter';

/** The exported footer in the document's design: legacy's framed footer, or only its buttons under nucleon. */
export const ModalFooter = (props: Partial<ModalFooterProps>) =>
  useDesign() === 'nucleon' ? (
    <NucleonModalFooter {...props} />
  ) : (
    <LegacyModalFooter {...props} />
  );
