import { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import Divider from '@synerise/ds-divider';

import {
  BOOLEAN_CONTROL,
  CLASSNAME_ARG_CONTROL,
  NUMBER_CONTROL,
  STYLE_ARG_CONTROL,
} from '../../utils';
import { NO_SNAPSHOT } from '../../utils/chromatic';

export default {
  title: 'Components/Divider',
  component: Divider,
  // nucleon-adapted: the Nucleon interaction-test project runs these stories too.
  tags: ['autodocs', 'nucleon-adapted'],
  // Every story is a cell of the matrix story, which carries the snapshots.
  parameters: { ...NO_SNAPSHOT },
  argTypes: {
    style: STYLE_ARG_CONTROL,
    className: CLASSNAME_ARG_CONTROL,
    hiddenLine: BOOLEAN_CONTROL,
    withSideMargin: BOOLEAN_CONTROL,
    marginTop: NUMBER_CONTROL,
    marginBottom: NUMBER_CONTROL,
    dashed: {
      control: 'boolean',
      defaultValue: false,
      description: 'If true, the divider will be dashed.',
    },
    labelAbove: {
      control: 'text',
      description: 'The text label above the divider.',
    },
    labelBelow: {
      control: 'text',
      description: 'The text label below the divider.',
    },
    type: {
      control: { type: 'select', options: ['horizontal', 'vertical'] },
      description: 'The type of the divider',
    },
  },
  decorators: [
    (Story) => (
      <div
        style={{
          background: 'var(--ds-page-bg)',
          width: '300px',
          padding: '16px',
        }}
      >
        <Story />
      </div>
    ),
  ],
  render: (args) => <Divider {...args} />,
} as Meta<typeof Divider>;

export const Default: StoryObj<typeof Divider> = {
  args: {
    marginTop: 24,
    marginBottom: 24,
    dashed: false,
    labelAbove: ' ',
    labelBelow: ' ',
  },
};

export const WithLabelAbove: StoryObj<typeof Divider> = {
  args: {
    ...Default.args,
    withSideMargin: true,
    labelAbove: 'Label Above',
  },
};

export const WithLabelBelow: StoryObj<typeof Divider> = {
  args: {
    ...Default.args,
    withSideMargin: true,
    labelBelow: 'Label Below',
  },
};

export const WithBothLabels: StoryObj<typeof Divider> = {
  args: {
    ...Default.args,
    withSideMargin: true,
    labelAbove: 'Label Above',
    labelBelow: 'Label Below',
  },
};

export const Dashed: StoryObj<typeof Divider> = {
  args: { dashed: true, withSideMargin: true },
};

export const LabelOnly: StoryObj<typeof Divider> = {
  args: { hiddenLine: true, labelAbove: 'Section' },
};

export const Vertical: StoryObj<typeof Divider> = {
  render: (args) => (
    <div style={{ display: 'flex', alignItems: 'center', height: '24px' }}>
      <span>Left</span>
      <Divider {...args} type="vertical" />
      <span>Right</span>
    </div>
  ),
};
