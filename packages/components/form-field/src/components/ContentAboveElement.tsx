import React from 'react';

import { useDesign } from '@synerise/ds-core';

import type { ContentAboveProps } from '../FormField.types';
import { NucleonContentAbove } from '../NucleonFormField/NucleonContentAbove';
import { ContentAboveElement as LegacyContentAboveElement } from './LegacyContentAboveElement';

/** The legacy label row, or its Nucleon adapter under `DSProvider design="nucleon"`. */
export const ContentAboveElement = (props: ContentAboveProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonContentAbove {...props} />
  ) : (
    <LegacyContentAboveElement {...props} />
  );
