import React from 'react';

import { useDesign } from '@synerise/ds-core';

import NucleonSearchButton from '../../NucleonSearch/NucleonSearchButton';
import LegacySearchButton from './LegacySearchButton';
import type { SearchButtonProps } from './SearchButton.types';

/** Renders the legacy search toggle, or its Nucleon adapter under `design="nucleon"`. */
const SearchButton = (props: SearchButtonProps) =>
  useDesign() === 'nucleon' ? (
    <NucleonSearchButton {...props} />
  ) : (
    <LegacySearchButton {...props} />
  );

export default SearchButton;
