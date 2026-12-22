import React, { useMemo } from 'react';

import { LegacyDesignScope, withOuterDesign } from '@synerise/ds-core';

import LegacySearchInput from '../Elements/SearchInput/LegacySearchInput';
import type { SearchInputProps } from '../Elements/SearchInput/SearchInput.types';

/**
 * A SearchInput with a filter label under `design="nucleon"`: Nucleon Search has no slot for the
 * label, so the legacy input renders in a legacy scope. The label's icon, the clear tooltip and the
 * input tooltip are the caller's and render in the outer design.
 */
export const NucleonLegacySearchInput = ({
  filterLabel,
  clearTooltip,
  searchTooltipProps,
  ...props
}: SearchInputProps) => {
  const labelInScope = useMemo(
    () =>
      filterLabel?.icon
        ? { ...filterLabel, icon: withOuterDesign(filterLabel.icon) }
        : filterLabel,
    [filterLabel],
  );
  return (
    <LegacyDesignScope>
      <LegacySearchInput
        {...props}
        filterLabel={labelInScope}
        clearTooltip={withOuterDesign(clearTooltip)}
        searchTooltipProps={
          searchTooltipProps && {
            ...searchTooltipProps,
            title: withOuterDesign(searchTooltipProps.title),
          }
        }
      />
    </LegacyDesignScope>
  );
};

export default NucleonLegacySearchInput;
