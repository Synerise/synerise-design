import { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import Icon, { ExternalLinkM } from '@synerise/ds-icon';
import ListItem from '@synerise/ds-list-item';
import Panel, { PanelProps } from '@synerise/ds-panel';

import { fixedWrapper588 } from '../../utils';
import { NO_SNAPSHOT } from '../../utils/chromatic';
import { controls } from './Panel.data';

export default {
  component: Panel,
  title: 'Components/Panel',
  tags: ['autodocs', 'new', 'nucleon-adapted'],
  parameters: {
    layout: 'centered',
    controls: {
      include: Object.keys(controls),
    },
  },
  decorators: [fixedWrapper588],
  args: {},
  argTypes: {
    ...controls,
  },
} as Meta<PanelProps>;

export const PanelWithListItem: StoryObj<PanelProps> = {
  // Shown in PanelMatrix.
  parameters: { ...NO_SNAPSHOT },
  args: {
    children: (
      <ListItem suffixel={<Icon component={<ExternalLinkM />} />}>
        Process name
      </ListItem>
    ),
  },
};
export const PanelWithLabel: StoryObj<PanelProps> = {
  // Shown in PanelMatrix.
  parameters: { ...NO_SNAPSHOT },
  args: {
    label: 'Label',
    tooltip: 'Tooltip description',
    id: 'panel-with-label',
    children: (
      <ListItem suffixel={<Icon component={<ExternalLinkM />} />}>
        Process name
      </ListItem>
    ),
  },
};
