import React from 'react';

import { useDesign } from '@synerise/ds-core';

import type { FormFieldLabelProps } from '../FormField.types';
import { NucleonFormFieldLabel } from '../NucleonFormField/NucleonFormFieldLabel';
import { FormFieldLabel as LegacyFormFieldLabel } from './LegacyFormFieldLabel';

/** The legacy label, or a Nucleon Label under `DSProvider design="nucleon"`. */
export const FormFieldLabel = (props: FormFieldLabelProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonFormFieldLabel {...props} />
  ) : (
    <LegacyFormFieldLabel {...props} />
  );
