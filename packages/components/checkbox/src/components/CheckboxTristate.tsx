import React from 'react';

import type { CheckboxTristateProps } from '../Checkbox.types';
import { CheckboxBase } from './CheckboxBase';
import { useTristateState } from './useTristateState';

export const CheckboxTristate = (props: CheckboxTristateProps) => {
  const {
    checked: _checked,
    defaultChecked: _defaultChecked,
    onChange: _onChange,
    tristate: _tristate,
    ...restProps
  } = props;
  const { checked, indeterminate, handleChange } = useTristateState(props);

  return (
    <CheckboxBase
      checked={checked}
      indeterminate={indeterminate}
      onChange={handleChange}
      {...restProps}
    />
  );
};
