import React, {
  type CSSProperties,
  cloneElement,
  isValidElement,
  type ReactElement,
} from 'react';

import {
  LegacyDesignScope,
  OuterDesignScope,
  withOuterDesign,
} from '@synerise/ds-core';

import LegacySearch from '../LegacySearch';
import type { AnyObject, DataSetProps, SearchProps } from '../Search.types';

type OuterRowProps = {
  row: ReactElement;
  style?: CSSProperties;
};

/** A dropdown row of the caller's: takes the props the legacy list adds and renders in the outer design. */
const OuterRow = ({ row, ...rowProps }: OuterRowProps) => (
  <OuterDesignScope>{cloneElement(row, rowProps)}</OuterDesignScope>
);

/** The legacy list clones each row with its style, click and class, so the row is wrapped, not the result. */
export const rowsInOuterDesign = <D extends DataSetProps | null | undefined>(
  displayProps: D,
): D => {
  if (!displayProps) {
    return displayProps;
  }
  const { itemRender } = displayProps;
  return {
    ...displayProps,
    // biome-ignore lint/suspicious/noExplicitAny: item shape is caller-defined, as in DataSetProps
    itemRender: (item: any) => {
      const row = itemRender(item);
      return isValidElement<{ style?: CSSProperties }>(row) ? (
        <OuterRow row={row} style={row.props.style} />
      ) : (
        row
      );
    },
  };
};

/**
 * The full Search under `design="nucleon"`: the legacy search in a legacy scope. Its recent,
 * parameter and suggestion dropdown and the filter label in the box have no Nucleon counterpart.
 * The caller's rows, divider and tooltip title render in the outer design.
 */
export function NucleonLegacySearch<
  T extends AnyObject,
  U extends AnyObject,
  S extends AnyObject,
>(props: SearchProps<T, U, S>) {
  const {
    divider,
    recentDisplayProps,
    parametersDisplayProps,
    suggestionsDisplayProps,
    searchTooltipProps,
  } = props;
  return (
    <LegacyDesignScope>
      <LegacySearch
        {...props}
        divider={withOuterDesign(divider)}
        recentDisplayProps={rowsInOuterDesign(recentDisplayProps)}
        parametersDisplayProps={rowsInOuterDesign(parametersDisplayProps)}
        suggestionsDisplayProps={rowsInOuterDesign(suggestionsDisplayProps)}
        searchTooltipProps={
          searchTooltipProps && {
            ...searchTooltipProps,
            title: withOuterDesign(searchTooltipProps.title),
          }
        }
      />
    </LegacyDesignScope>
  );
}

export default NucleonLegacySearch;
