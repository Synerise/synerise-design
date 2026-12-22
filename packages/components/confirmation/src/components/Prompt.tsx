import React from 'react';

import { useDesign } from '@synerise/ds-core';

import type { PromptProps } from '../Confirmation.types';
import NucleonPrompt from '../NucleonConfirmation/NucleonPrompt';
import { Prompt as LegacyPrompt } from './LegacyPrompt';

export const Prompt = (props: PromptProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonPrompt {...props} />
  ) : (
    <LegacyPrompt {...props} />
  );
