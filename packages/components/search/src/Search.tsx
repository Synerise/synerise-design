import React from 'react';

import { useDesign } from '@synerise/ds-core';

import LegacySearch from './LegacySearch';
import NucleonLegacySearch from './NucleonSearch/NucleonLegacySearch';
import type { AnyObject, SearchProps } from './Search.types';

/**
 * Renders the legacy search, or, under `DSProvider design="nucleon"`, the same legacy search inside
 * a legacy scope: its dropdown and filter label have no Nucleon counterpart.
 */
export function Search<
  T extends AnyObject,
  U extends AnyObject,
  S extends AnyObject,
>(props: SearchProps<T, U, S>) {
  return useDesign() === 'nucleon' ? (
    <NucleonLegacySearch {...props} />
  ) : (
    <LegacySearch {...props} />
  );
}

export default Search;
