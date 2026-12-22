import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import type { AutocompleteProps } from './Autocomplete.types';
import LegacyAutocomplete from './LegacyAutocomplete';
import { NucleonAutocomplete } from './NucleonAutocomplete/NucleonAutocomplete';
import { Option } from './Option';

/**
 * Renders the legacy Autocomplete, or its Nucleon adapter under `DSProvider design="nucleon"`.
 * Only the adapter takes a ref: the legacy component never had one.
 */
const AutocompleteRoot = forwardRef<HTMLDivElement, AutocompleteProps>(
  (props, ref) =>
    useDesign() === 'nucleon' ? (
      <NucleonAutocomplete {...props} ref={ref} />
    ) : (
      <LegacyAutocomplete {...props} />
    ),
);

AutocompleteRoot.displayName = 'Autocomplete';

const Autocomplete = Object.assign(AutocompleteRoot, { Option });

export default Autocomplete;
