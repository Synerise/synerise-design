import { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';
import { fn } from 'storybook/test';

import Button from '@synerise/ds-button';
import Loader from '@synerise/ds-loader';
import Toast, { ToastProps } from '@synerise/ds-toast';
import {
  FirstButtonWrapper,
  Wrapper,
} from '@synerise/ds-toast/dist/Toast.styles';
import UnorderedList from '@synerise/ds-unordered-list';

import {
  BOOLEAN_CONTROL,
  controlFromOptionsArray,
  fixedWrapper400,
  gappedColumnDecorator,
  REACT_NODE_AS_STRING,
} from '../../utils';
import { NO_SNAPSHOT } from '../../utils/chromatic';
import { ButtonShowingToast, data } from './Toast.data';

export default {
  title: 'Components/Toast',
  tags: ['autodocs', 'nucleon-adapted'],
  component: Toast,
  // ToastMatrix snapshots every story in both designs.
  parameters: { ...NO_SNAPSHOT },
  decorators: [gappedColumnDecorator, fixedWrapper400],
  render: (args) => {
    return <Toast {...args} />;
  },
  argTypes: {
    message: REACT_NODE_AS_STRING,
    description: REACT_NODE_AS_STRING,
    type: controlFromOptionsArray('select', [
      'success',
      'warning',
      'negative',
      'informative',
    ]),
    withClose: BOOLEAN_CONTROL,
    expander: BOOLEAN_CONTROL,
    expanded: BOOLEAN_CONTROL,
    button: {
      control: false,
    },
    expandedContent: {
      control: false,
    },
  },
} as Meta<ToastProps>;

type Story = StoryObj<ToastProps>;

export const Default: Story = {
  args: {
    message: 'Campaign saved!',
    type: 'success',
    description: 'No response from server, try again later',
    withClose: false,
    onDismiss: fn(),
    onCloseClick: fn(),
  },
};
const TYPES = ['success', 'warning', 'negative', 'informative'] as const;
export const AllTypes: Story = {
  render: (args) => {
    return (
      <>
        {TYPES.map((type) => (
          <Toast {...args} message={`Toast type: ${type}`} type={type} />
        ))}
      </>
    );
  },
  args: {
    ...Default.args,
  },
};

export const WithCloseIcon: Story = {
  ...Default,
  args: {
    ...Default.args,
    withClose: true,
  },
};
export const WithExpander: Story = {
  ...Default,
  args: {
    ...Default.args,
    expander: true,
  },
};
export const WithButton: Story = {
  ...Default,
  args: {
    ...Default.args,
    expanded: true,
    button: (
      <FirstButtonWrapper>
        <Button type="secondary" mode="label">
          Button
        </Button>
      </FirstButtonWrapper>
    ),
  },
};

export const ShowToast: Story = {
  ...Default,
  parameters: { ...NO_SNAPSHOT },
  render: ({ type, ...args }) => {
    return <ButtonShowingToast type={type} {...args} />;
  },
};

export const WithList: Story = {
  ...Default,
  args: {
    ...Default.args,
    expanded: true,
    expandedContent: (
      <Wrapper>
        <UnorderedList data={data} indexFormatter={undefined} />
      </Wrapper>
    ),
  },
};

/** A loading toast: apps pass a ds-loader as the icon and close the toast when the work ends. */
export const WithLoaderIcon: Story = {
  ...Default,
  args: {
    ...Default.args,
    type: 'informative',
    message: 'Preparing your export',
    description: undefined,
    customIcon: <Loader size="S" />,
  },
};
