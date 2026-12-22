import React from 'react';

import { useDesign } from '@synerise/ds-core';

import NucleonSearchHeader from '../../NucleonSearch/NucleonSearchHeader';
import LegacySearchHeader from './LegacySearchHeader';
import type { SearchHeaderProps } from './SearchHeader.types';

/** Renders the legacy section header, or a Nucleon GroupLabel under `design="nucleon"`. */
const SearchHeader = (props: SearchHeaderProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonSearchHeader {...props} />
  ) : (
    <LegacySearchHeader {...props} />
  );

export default SearchHeader;
