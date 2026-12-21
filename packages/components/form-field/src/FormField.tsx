import React from 'react';

import { useDesign } from '@synerise/ds-core';

import type { FormFieldProps } from './FormField.types';
import LegacyFormField from './LegacyFormField';
import NucleonFormField from './NucleonFormField/NucleonFormField';

/** Renders the legacy form field, or its Nucleon adapter under `DSProvider design="nucleon"`. */
const FormField = (props: FormFieldProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonFormField {...props} />
  ) : (
    <LegacyFormField {...props} />
  );

export default FormField;
