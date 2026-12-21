import React from 'react';

import { useDesign } from '@synerise/ds-core';

import type { ContentBelowProps } from '../FormField.types';
import { NucleonContentBelow } from '../NucleonFormField/NucleonContentBelow';
import { ContentBelowElement as LegacyContentBelowElement } from './LegacyContentBelowElement';

/** The legacy error and hint lines, or their Nucleon adapter under `DSProvider design="nucleon"`. */
export const ContentBelowElement = (props: ContentBelowProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonContentBelow {...props} />
  ) : (
    <LegacyContentBelowElement {...props} />
  );
