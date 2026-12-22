import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import type { CreatorProps } from '@synerise/ds-button';
import Button, { CreatorStatus } from '@synerise/ds-button';

import {
  BOOLEAN_CONTROL,
  CLASSNAME_ARG_CONTROL,
  controlFromOptionsArray,
  fixedWrapper400,
  STRING_CONTROL,
} from '../../utils';
import { NO_SNAPSHOT, NUCLEON_MODE } from '../../utils/chromatic';

const meta: Meta<CreatorProps> = {
  title: 'Components/Button/Creator',
  tags: ['autodocs', 'nucleon-adapted'],
  decorators: [fixedWrapper400],
  component: Button.Creator,
  argTypes: {
    status: {
      ...controlFromOptionsArray('select', ['default', 'error', 'upload']),
    },
    label: STRING_CONTROL,
    block: BOOLEAN_CONTROL,
    labelAlign: {
      ...controlFromOptionsArray('select', ['center', 'left']),
    },
    disabled: BOOLEAN_CONTROL,
    className: CLASSNAME_ARG_CONTROL,
  },
};

export default meta;

export const Creator: StoryObj<CreatorProps> = {
  render: (args) => <Button.Creator {...args} />,
  parameters: {
    ...NO_SNAPSHOT,
    docs: {
      source: {
        code: `<Creator />`,
      },
    },
  },
};

export const CreatorWithLabel: StoryObj<CreatorProps> = {
  ...Creator,
  args: {
    label: 'Label',
  },
  parameters: {
    ...NO_SNAPSHOT,
    docs: {
      source: {
        code: `<Creator label="Label" />`,
      },
    },
  },
};

export const CreatorBlock: StoryObj<CreatorProps> = {
  ...Creator,
  args: {
    label: 'Label',
    block: true,
    labelAlign: 'center',
  },
  parameters: {
    ...NO_SNAPSHOT,
    docs: {
      source: {
        code: `<Creator
  label="Label"
  block
  labelAlign="center"
/>`,
      },
    },
  },
};

const CREATOR_STATES: Record<string, CreatorProps> = {
  'icon only': { 'aria-label': 'Add' } as CreatorProps,
  label: { label: 'Add item' },
  'block, centred': { label: 'Add item', block: true },
  'block, left': { label: 'Add item', block: true, labelAlign: 'left' },
  error: { label: 'Add item', status: CreatorStatus.Error },
  upload: { label: 'Add item', status: CreatorStatus.Upload },
  disabled: { label: 'Add item', disabled: true },
};

/** Every Creator state, so the single stories above need no snapshot of their own. */
export const CreatorMatrix: StoryObj<CreatorProps> = {
  parameters: { ...NUCLEON_MODE },
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      {Object.entries(CREATOR_STATES).map(([state, props]) => (
        <div
          key={state}
          style={{ display: 'grid', gap: 4, justifyItems: 'start' }}
        >
          <span>{state}</span>
          <Button.Creator {...props} />
        </div>
      ))}
    </div>
  ),
};
