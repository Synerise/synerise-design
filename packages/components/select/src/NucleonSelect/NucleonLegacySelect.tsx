import React, { forwardRef, type ReactElement } from 'react';

import { LegacyDesignScope, withOuterDesign } from '@synerise/ds-core';

import LegacySelect from '../LegacySelect';
import type { SelectProps } from '../Select.types';

/**
 * A Select with `dropdownRender` under `design="nucleon"`: the legacy select in a legacy scope,
 * since Nucleon's lists take only their own rows. What the caller renders around the list, and
 * the caller's other nodes, go back to the outer design; the legacy list itself stays legacy.
 */
export const NucleonLegacySelect = forwardRef<HTMLDivElement, SelectProps>(
  (props, ref) => {
    const {
      dropdownRender,
      label,
      description,
      errorText,
      tooltip,
      prefixel,
      suffixel,
      placeholder,
      notFoundContent,
      suffixIcon,
      clearIcon,
      maxTagPlaceholder,
    } = props;
    return (
      <LegacyDesignScope>
        <LegacySelect
          {...props}
          ref={ref}
          label={withOuterDesign(label)}
          description={withOuterDesign(description)}
          errorText={withOuterDesign(errorText)}
          tooltip={withOuterDesign(tooltip)}
          prefixel={withOuterDesign(prefixel)}
          suffixel={withOuterDesign(suffixel)}
          placeholder={withOuterDesign(placeholder)}
          notFoundContent={withOuterDesign(notFoundContent)}
          suffixIcon={withOuterDesign(suffixIcon)}
          clearIcon={withOuterDesign(clearIcon)}
          maxTagPlaceholder={
            typeof maxTagPlaceholder === 'function'
              ? (omitted) => withOuterDesign(maxTagPlaceholder(omitted))
              : withOuterDesign(maxTagPlaceholder)
          }
          dropdownRender={
            dropdownRender &&
            ((menu: ReactElement) =>
              withOuterDesign(
                dropdownRender(<LegacyDesignScope>{menu}</LegacyDesignScope>),
              ) as ReactElement)
          }
        />
      </LegacyDesignScope>
    );
  },
);

NucleonLegacySelect.displayName = 'Select';
