import { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import type { CardGroupProps } from '@synerise/ds-card';
import { CardGroup } from '@synerise/ds-card';

import CardMeta from './Card.stories';
import { CardWithState } from './card.data';

type Story = StoryObj<CardGroupProps>;

export default {
  component: CardGroup,
  title: 'Components/Card',
  // nucleon-adapted: the Nucleon interaction-test project runs this story too.
  tags: ['autodocs', 'nucleon-adapted'],
  parameters: {
    layout: 'padded',
  },
  render: (args) => {
    return (
      <CardGroup {...args}>
        <CardWithState {...CardMeta.args} />
        <CardWithState {...CardMeta.args} />
        <CardWithState {...CardMeta.args} />
        <CardWithState {...CardMeta.args} />
      </CardGroup>
    );
  },
  args: {
    columns: 2,
  },
  argTypes: {},
} as Meta<CardGroupProps>;

export const Group: Story = {
  name: 'Card Group',
};
