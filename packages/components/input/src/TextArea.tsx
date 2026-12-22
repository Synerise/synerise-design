import React from 'react';

import { useDesign } from '@synerise/ds-core';

import { TextArea as LegacyTextArea } from './LegacyTextArea';
import { NucleonTextArea } from './NucleonInput/NucleonTextArea';
import type { TextareaProps } from './TextArea.types';

export const TextArea = (props: TextareaProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonTextArea {...props} />
  ) : (
    <LegacyTextArea {...props} />
  );

export { RawTextArea } from './LegacyTextArea';
