import { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import Toast, { removeToast, ToastProps } from '@synerise/ds-toast';

import {
  BOOLEAN_CONTROL,
  controlFromOptionsArray,
  fixedWrapper400,
  gappedColumnDecorator,
  REACT_NODE_AS_STRING,
  sleep,
} from '../../utils';
import { ShowToast } from './Toast.stories';

export default {
  title: 'Components/Toast/Tests',
  tags: ['autodocs', 'nucleon-adapted'],
  component: Toast,
  decorators: [gappedColumnDecorator, fixedWrapper400],
  // toasts live in a global store, so one left by the previous story would be counted too
  beforeEach: () => removeToast(),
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

const TOAST_MESSAGE = 'TOAST_MESSAGE';

// Nucleon's stack portals to the body (and announces each toast again in a live region); the legacy
// Toaster renders next to the story.
const toastRegion = (canvasElement: HTMLElement) =>
  within(
    document.querySelector<HTMLElement>('[data-slot="toast-viewport"]') ??
      canvasElement.parentElement!,
  );
export const ShowSingleToast: Story = {
  ...ShowToast,
  parameters: {
    ...ShowToast.parameters,
    chromatic: { disableSnapshot: false },
  },
  args: {
    ...ShowToast.args,
    message: TOAST_MESSAGE,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.getByRole('button'));
    await waitFor(async () =>
      expect(
        await toastRegion(canvasElement).findByText(TOAST_MESSAGE),
      ).toBeInTheDocument(),
    );
  },
};

export const ShowMultipleToasts: Story = {
  ...ShowToast,
  parameters: {
    ...ShowToast.parameters,
    chromatic: { disableSnapshot: false },
  },
  args: {
    ...ShowToast.args,
    message: TOAST_MESSAGE,
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.getByRole('button'));
    await waitFor(async () =>
      expect(
        await toastRegion(canvasElement).findByText(TOAST_MESSAGE),
      ).toBeInTheDocument(),
    );
    await sleep(500);
    await userEvent.click(await canvas.getByRole('button'));
    await waitFor(async () =>
      expect(
        await toastRegion(canvasElement).findAllByText(TOAST_MESSAGE),
      ).toHaveLength(2),
    );
  },
};
