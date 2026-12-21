import { Meta, StoryObj } from '@storybook/react-vite';
import isChromatic from 'chromatic/isChromatic';
import React from 'react';
import { fn } from 'storybook/test';

import Button from '@synerise/ds-button';
import Icon, { CloseM, WarningFillM } from '@synerise/ds-icon';
import Popconfirm, { PopconfirmProps } from '@synerise/ds-popconfirm';
import { PLACEMENT_MAP } from '@synerise/ds-popover';

import {
  BOOLEAN_CONTROL,
  centeredPaddedWrapper,
  controlFromOptionsArray,
  fixedWrapper300,
} from '../../utils';
import { NO_SNAPSHOT } from '../../utils/chromatic';

type Story = StoryObj<PopconfirmProps>;

export default {
  component: Popconfirm,
  title: 'Components/Popconfirm',
  // nucleon-adapted: the Nucleon interaction-test project runs these stories too.
  tags: ['autodocs', 'nucleon-adapted'],
  decorators: [fixedWrapper300, centeredPaddedWrapper],
  render: (args) => {
    return <Popconfirm {...args} />;
  },
  argTypes: {
    placement: controlFromOptionsArray('select', Object.keys(PLACEMENT_MAP)),
    disabled: BOOLEAN_CONTROL,
    open: BOOLEAN_CONTROL,
    onCancel: {
      action: 'onCancel',
    },
    onConfirm: {
      action: 'onConfirm',
    },
  },
  args: {
    children: <Button>Click me</Button>,
    cancelText: 'No',
    okText: 'Yes',
    okType: 'primary',
    title: 'Are you sure to delete this item and move to the next category',
    onCancel: fn(),
    onConfirm: fn(),
    onOpenChange: fn(),
    closeIcon: <Icon component={<CloseM />} />,
    placement: 'top',
    mouseEnterDelay: 0,
    mouseLeaveDelay: 0,
    trigger: 'click',
  },
} as Meta<PopconfirmProps>;

export const Default: Story = {
  parameters: { ...NO_SNAPSHOT },
};

export const withDescription: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    description: 'This is popconfirm modal example with simple body text here',
  },
};
export const persitentlyOpen: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    open: true,
    staticVisible: true,
  },
};

export const Open: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    open: true,
    description: 'This is popconfirm modal example with simple body text here',
    imagesAutoplay: !isChromatic(),
    imagesAutoplaySpeed: 1000,
    images: [
      'https://cdn.pixabay.com/photo/2013/11/28/10/36/road-220058_960_720.jpg',
      'https://cdn.pixabay.com/photo/2015/07/09/22/45/tree-838667_960_720.jpg',
      'https://cdn.pixabay.com/photo/2015/07/05/10/18/tree-832079_960_720.jpg',
    ],
    icon: (
      <Icon
        component={<WarningFillM />}
        color="var(--ds-color-icon-warning-default)"
      />
    ),
  },
};
