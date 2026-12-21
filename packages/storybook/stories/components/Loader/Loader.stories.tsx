import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import Loader from '@synerise/ds-loader';

import {
  CLASSNAME_ARG_CONTROL,
  centeredPaddedWrapper,
  controlFromOptionsArray,
  REACT_NODE_AS_STRING,
} from '../../utils';
import { NO_SNAPSHOT } from '../../utils/chromatic';
import { COLOR_OPTIONS, fontSizes, formatter, iconSizes } from './Loader.data';

export default {
  title: 'Components/Loader',
  // nucleon-adapted: the Nucleon interaction-test project runs these stories too.
  tags: ['autodocs', 'nucleon-adapted'],
  // Every story is a cell of the matrix story, which carries the snapshots.
  parameters: { ...NO_SNAPSHOT },
  component: Loader,
  decorators: [centeredPaddedWrapper],
  argTypes: {
    className: CLASSNAME_ARG_CONTROL,
    label: REACT_NODE_AS_STRING,
    text: REACT_NODE_AS_STRING,
    size: {
      ...controlFromOptionsArray('select', Object.keys(iconSizes)),
      mapping: iconSizes,
    },
    fontSize: {
      ...controlFromOptionsArray('select', Object.keys(fontSizes)),
      mapping: fontSizes,
    },
    labelPosition: {
      ...controlFromOptionsArray('select', ['right', 'bottom']),
    },
    color: COLOR_OPTIONS,
    percentFormatter: {
      control: false,
    },
  },
} as Meta<typeof Loader>;

type Story = StoryObj<typeof Loader>;

export const Default: Story = {
  args: {
    label: 'Loading...',
    size: 'L',
    fontSize: 'small',
    labelPosition: 'right',
    color: 'grey',
  },
};

export const LoaderWithPercentFormatter: Story = {
  ...Default,
  args: {
    ...Default.args,
    percentFormatter: formatter,
  },
};

export const LoaderWithHeaderAndDescription: Story = {
  args: {
    text: 'You will be redirected to Synerise',
    label: 'Please wait a second to proceed.',
    size: 'L',
    fontSize: 'small',
    labelPosition: 'bottom',
    color: 'grey',
  },
};
