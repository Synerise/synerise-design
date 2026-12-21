import type { Meta, StoryObj } from '@storybook/react-vite';
import React, { useEffect, useState } from 'react';

import type { SwitchProps } from '@synerise/ds-switch';
import Switch from '@synerise/ds-switch';

import {
  BOOLEAN_CONTROL,
  CLASSNAME_ARG_CONTROL,
  fixedWrapper400,
  PREFIXCLS_ARG_CONTROL,
  REACT_NODE_AS_STRING,
  STYLE_ARG_CONTROL,
} from '../../utils';
import { NO_SNAPSHOT } from '../../utils/chromatic';

export default {
  title: 'Components/Switch',
  // nucleon-adapted: the Nucleon interaction-test project runs these stories too.
  tags: ['autodocs', 'nucleon-adapted'],
  component: Switch,
  decorators: [fixedWrapper400],
  parameters: {
    ...NO_SNAPSHOT,
    controls: {
      exclude: [
        'tooltipIcon',
        'unCheckedChildren',
        'checkedChildren',
        'autoFocus',
        'defaultChecked',
      ],
    },
  },
  argTypes: {
    className: CLASSNAME_ARG_CONTROL,
    checked: BOOLEAN_CONTROL,
    disabled: BOOLEAN_CONTROL,
    loading: BOOLEAN_CONTROL,
    description: REACT_NODE_AS_STRING,
    errorText: REACT_NODE_AS_STRING,
    label: REACT_NODE_AS_STRING,
    prefixCls: PREFIXCLS_ARG_CONTROL,
    style: STYLE_ARG_CONTROL,
    title: {
      description: 'Title attribute of the &lt;button&gt; html element',
      control: 'text',
    },
    tooltip: REACT_NODE_AS_STRING,
    withFormElementMargin: {
      description:
        'Renders with bottom margin standard to all form elements (16px)',
      ...BOOLEAN_CONTROL,
    },
  },
} as Meta<SwitchProps>;

// Local state (not useArgs) so the stories also render as cells of SwitchMatrix.
const StatefulSwitch = ({ checked: initial, ...args }: SwitchProps) => {
  const [checked, setChecked] = useState(Boolean(initial));
  useEffect(() => setChecked(Boolean(initial)), [initial]);
  return <Switch {...args} checked={checked} onChange={setChecked} />;
};

export const Default: StoryObj<SwitchProps> = {
  render: (args: SwitchProps) => <StatefulSwitch {...args} />,
};

export const SwitchWithLabel: StoryObj<SwitchProps> = {
  ...Default,
  args: {
    ...Default.args,
    label: 'Option',
    tooltip: null,
  },
};

export const SwitchWithError: StoryObj<SwitchProps> = {
  ...Default,
  args: {
    ...Default.args,
    label: 'Option',
    errorText: 'Error',
    tooltip: null,
  },
};

export const SwitchWithDescription: StoryObj<SwitchProps> = {
  ...SwitchWithLabel,
  args: {
    ...SwitchWithLabel.args,
    description: 'Description',
  },
};

export const SwitchWithBottomMargin: StoryObj<SwitchProps> = {
  ...SwitchWithDescription,
  args: {
    ...SwitchWithDescription.args,
    withFormElementMargin: true,
  },
};

export const SwitchChecked: StoryObj<SwitchProps> = {
  ...SwitchWithDescription,
  args: {
    ...SwitchWithDescription.args,
    checked: true,
  },
};

export const SwitchDisabled: StoryObj<SwitchProps> = {
  ...SwitchWithDescription,
  args: {
    ...SwitchWithDescription.args,
    disabled: true,
  },
};

export const SwitchDisabledChecked: StoryObj<SwitchProps> = {
  ...SwitchDisabled,
  args: {
    ...SwitchDisabled.args,
    checked: true,
  },
};

export const SwitchLoading: StoryObj<SwitchProps> = {
  ...SwitchWithDescription,
  args: {
    ...SwitchWithDescription.args,
    checked: true,
    loading: true,
  },
};

export const SwitchWithTooltip: StoryObj<SwitchProps> = {
  ...SwitchWithDescription,
  args: {
    ...SwitchWithDescription.args,
    tooltip: 'What this option changes',
  },
};

export const SwitchWithoutLabel: StoryObj<SwitchProps> = {
  ...Default,
  args: {
    ...Default.args,
    label: '',
    'aria-label': 'Option',
  },
};
