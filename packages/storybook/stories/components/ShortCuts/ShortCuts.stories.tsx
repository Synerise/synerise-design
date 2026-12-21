import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import { ArrowUpM } from '@synerise/ds-icon';
import ShortCuts from '@synerise/ds-short-cuts';

import {
  BOOLEAN_CONTROL,
  centeredPaddedWrapper,
  controlFromOptionsArray,
  REACT_NODE_AS_STRING,
} from '../../utils';
import { NO_SNAPSHOT } from '../../utils/chromatic';

const COLOR_OPTIONS = {
  Dark: 'dark',
  Light: 'light',
};

export default {
  title: 'Components/ShortCuts',
  // nucleon-adapted: the Nucleon interaction-test project runs these stories too.
  tags: ['autodocs', 'nucleon-adapted'],
  // Every story is a cell of the matrix story, which carries the snapshots.
  parameters: { ...NO_SNAPSHOT },
  component: ShortCuts,
  decorators: [centeredPaddedWrapper],
  argTypes: {
    size: { ...controlFromOptionsArray('select', ['L', 'S']) },
    icon: REACT_NODE_AS_STRING,
    color: {
      ...controlFromOptionsArray('select', Object.keys(COLOR_OPTIONS)),
      mapping: COLOR_OPTIONS,
    },
    children: REACT_NODE_AS_STRING,
    autoWidth: BOOLEAN_CONTROL,
  },
} as Meta<typeof ShortCuts>;

type Story = StoryObj<typeof ShortCuts>;

export const Default: Story = {
  args: {
    size: 'L',
    color: 'dark',
    children: 'S',
    autoWidth: false,
  },
};

export const ShortCutWithIcon: Story = {
  ...Default,
  args: {
    ...Default.args,
    icon: <ArrowUpM />,
  },
};
