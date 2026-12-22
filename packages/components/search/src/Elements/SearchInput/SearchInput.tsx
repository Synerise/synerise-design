import React from 'react';

import { useDesign } from '@synerise/ds-core';

import NucleonSearchInput from '../../NucleonSearch/NucleonSearchInput';
import LegacySearchInput from './LegacySearchInput';
import type { SearchInputProps } from './SearchInput.types';

/** Renders the legacy search input, or its Nucleon adapter under `DSProvider design="nucleon"`. */
const SearchInput = (props: SearchInputProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonSearchInput {...props} />
  ) : (
    <LegacySearchInput {...props} />
  );

export default SearchInput;
