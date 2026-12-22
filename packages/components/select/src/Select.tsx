import React, { forwardRef } from 'react';

import { useDesign } from '@synerise/ds-core';

import LegacySelect from './LegacySelect';
import { NucleonLegacySelect } from './NucleonSelect/NucleonLegacySelect';
import { NucleonSelect } from './NucleonSelect/NucleonSelect';
import { Option } from './Option';
import type { SelectProps } from './Select.types';

/** Select in the document's design: the legacy select, or the Nucleon adapter under `design="nucleon"`. */
const SelectInner = forwardRef<HTMLDivElement, SelectProps>((props, ref) => {
  const design = useDesign();
  if (design !== 'nucleon') {
    return <LegacySelect {...props} ref={ref} />;
  }
  return props.dropdownRender ? (
    <NucleonLegacySelect {...props} ref={ref} />
  ) : (
    <NucleonSelect {...props} ref={ref} />
  );
});

SelectInner.displayName = 'Select';

type SelectComponent = typeof SelectInner & {
  Option: typeof Option;
};

const Select = SelectInner as SelectComponent;
Select.Option = Option;

export default Select;
