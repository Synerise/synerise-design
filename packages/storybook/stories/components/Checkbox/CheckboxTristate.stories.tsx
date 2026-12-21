import { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';
import { useArgs } from 'storybook/preview-api';
import { fn } from 'storybook/test';

import Checkbox, { CheckboxTristateProps } from '@synerise/ds-checkbox';

import {
  BOOLEAN_CONTROL,
  CLASSNAME_ARG_CONTROL,
  controlFromOptionsArray,
  PREFIXCLS_ARG_CONTROL,
  REACT_NODE_AS_STRING,
  STRING_CONTROL,
  STYLE_ARG_CONTROL,
} from '../../utils';
import { NO_SNAPSHOT } from '../../utils/chromatic';

export default {
  title: 'Components/Checkbox/CheckboxTristate',
  // nucleon-adapted: the Nucleon interaction-test project runs these stories too.
  tags: ['autodocs', 'nucleon-adapted'],
  component: Checkbox,

  parameters: {
    controls: {
      exclude: ['autoFocus', 'defaultChecked', 'type', 'tabIndex'],
    },
  },
  argTypes: {
    checked: BOOLEAN_CONTROL,
    disabled: BOOLEAN_CONTROL,
    withoutPadding: BOOLEAN_CONTROL,
    hasError: BOOLEAN_CONTROL,
    indeterminate: BOOLEAN_CONTROL,
    children: REACT_NODE_AS_STRING,
    prefixCls: PREFIXCLS_ARG_CONTROL,
    className: CLASSNAME_ARG_CONTROL,
    style: STYLE_ARG_CONTROL,
    description: STRING_CONTROL,
    errorText: STRING_CONTROL,
    name: STRING_CONTROL,
    id: STRING_CONTROL,
    value: STRING_CONTROL,
  },
  args: {
    onChange: fn(),
  },
} as Meta<CheckboxTristateProps>;

export const Default: StoryObj<CheckboxTristateProps> = {
  render: (args) => <Checkbox {...args} tristate />,
  // CheckboxMatrix shows the indeterminate and checked boxes, in both designs.
  parameters: { ...NO_SNAPSHOT },
};

export const Controlled: StoryObj<CheckboxTristateProps> = {
  render: (args) => {
    const [{ checked }, updateArgs] = useArgs();
    function onChange(event) {
      args.onChange?.(event);
      updateArgs({ checked: !checked });
    }

    return (
      <Checkbox checked={undefined} {...args} onChange={onChange} tristate />
    );
  },
  parameters: {
    ...NO_SNAPSHOT,
    controls: {
      include: ['checked'],
    },
  },
  argTypes: {
    checked: {
      ...controlFromOptionsArray('radio', [true, false, undefined]),
    },
  },
};

export const DefaultChecked: StoryObj<CheckboxTristateProps> = {
  ...Default,
  args: {
    defaultChecked: true,
  },
  parameters: {
    ...NO_SNAPSHOT,
    controls: {
      include: [],
    },
  },
};
