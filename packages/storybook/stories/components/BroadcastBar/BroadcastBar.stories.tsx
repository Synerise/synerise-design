import { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import BroadcastBar from '@synerise/ds-broadcast-bar';
import Button from '@synerise/ds-button';

import {
  BOOLEAN_CONTROL,
  centeredPaddedWrapper,
  controlFromOptionsArray,
  REACT_NODE_AS_STRING,
} from '../../utils';
import { NO_SNAPSHOT } from '../../utils/chromatic';

export default {
  title: 'Components/Alert/BroadcastBar',
  // nucleon-adapted: the Nucleon interaction-test project runs these stories too.
  tags: ['autodocs', 'nucleon-adapted'],
  // Every story is a cell of the matrix story, which carries the snapshots.
  parameters: { ...NO_SNAPSHOT },
  component: BroadcastBar,
  decorators: [centeredPaddedWrapper],
  render: (args) => {
    return <BroadcastBar {...args} />;
  },
  argTypes: {
    description: REACT_NODE_AS_STRING,
    text: REACT_NODE_AS_STRING,
    type: {
      ...controlFromOptionsArray('select', ['success', 'warning', 'negative']),
    },
    withClose: BOOLEAN_CONTROL,
    button: REACT_NODE_AS_STRING,
  },
} as Meta<typeof BroadcastBar>;

type Story = StoryObj<typeof BroadcastBar>;

export const Default: Story = {
  args: {
    description: 'No response from server, try again later',
    type: 'success',
  },
};

export const withCloseIcon: Story = {
  ...Default,
  args: {
    ...Default.args,
    withClose: true,
  },
};
export const withButton: Story = {
  ...Default,
  args: {
    ...Default.args,
    button: (
      <Button mode="label" type="tertiary-white">
        Button
      </Button>
    ),
  },
};
