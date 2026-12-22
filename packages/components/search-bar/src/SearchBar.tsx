import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import LegacySearchBar from './LegacySearchBar';
import { NucleonSearchBar } from './NucleonSearchBar/NucleonSearchBar';
import type { SearchBarProps } from './SearchBar.types';

/** Renders the legacy search bar, or its Nucleon adapter under `DSProvider design="nucleon"`. */
const SearchBar = forwardRef<HTMLDivElement, SearchBarProps>((props, ref) =>
  useDesign() === 'nucleon' ? (
    <NucleonSearchBar {...props} ref={ref} />
  ) : (
    <LegacySearchBar {...props} ref={ref} />
  ),
);

export default SearchBar;
