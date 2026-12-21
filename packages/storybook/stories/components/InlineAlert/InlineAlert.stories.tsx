import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import InlineAlert from '@synerise/ds-inline-alert';

import {
  BOOLEAN_CONTROL,
  centeredPaddedWrapper,
  controlFromOptionsArray,
  REACT_NODE_AS_STRING,
} from '../../utils';
import { NO_SNAPSHOT } from '../../utils/chromatic';

const TYPES = ['success', 'warning', 'alert', 'info'] as const;

export default {
  title: 'Components/Alert/InlineAlert',
  // nucleon-adapted: the Nucleon interaction-test project runs these stories too.
  tags: ['autodocs', 'nucleon-adapted'],
  // Every story is a cell of the matrix story, which carries the snapshots.
  parameters: { ...NO_SNAPSHOT },
  component: InlineAlert,
  decorators: [centeredPaddedWrapper],
  argTypes: {
    type: { ...controlFromOptionsArray('select', TYPES) },
    message: REACT_NODE_AS_STRING,
    withEmphasis: REACT_NODE_AS_STRING,
    withLink: REACT_NODE_AS_STRING,
    iconAlert: BOOLEAN_CONTROL,
    hoverButton: BOOLEAN_CONTROL,
    disabled: BOOLEAN_CONTROL,
    customIcon: { control: false },
  },
  args: {
    type: 'success',
    iconAlert: true,
    message: 'This is a sample message',
  },
} as Meta<typeof InlineAlert>;

type Story = StoryObj<typeof InlineAlert>;

export const Default: Story = {
  args: {
    type: 'success',
  },
};

export const withLink: Story = {
  args: {
    type: 'success',
    withLink: 'Reset the screen!',
  },
};

export const withEmphasis: Story = {
  args: {
    type: 'success',
    withEmphasis: 'There was a problem with your request.',
  },
};

export const IconOnly: Story = {
  args: {
    type: 'alert',
    message: '',
  },
};

export const Disabled: Story = {
  args: {
    type: 'info',
    disabled: true,
  },
};

export const AllTypes: Story = {
  render: (args) => {
    return (
      <div>
        {TYPES.map((type) => (
          <InlineAlert key={type} {...args} type={type} />
        ))}
      </div>
    );
  },
  args: {
    type: 'alert',
    message: 'This is a sample message',
  },
};
