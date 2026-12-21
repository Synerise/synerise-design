import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import Button from '@synerise/ds-button';
import Modal from '@synerise/ds-modal';
import Popconfirm from '@synerise/ds-popconfirm';

import { NO_SNAPSHOT } from '../../utils/chromatic';

const meta: Meta = {
  title: 'Components/Popconfirm/Tests',
  // nucleon-adapted: the Nucleon interaction-test project runs these stories too.
  tags: ['nucleon-adapted'],
  parameters: { layout: 'centered' },
};

export default meta;

/**
 * A popconfirm opened inside a (legacy) ds-modal must paint above it: the point at the middle of
 * its layer hits the layer, not the modal. In the Nucleon design this proves the layer's z-index
 * lift over the legacy modal band.
 */
export const AboveAModal: StoryObj = {
  parameters: { ...NO_SNAPSHOT },
  render: () => (
    <Modal title="Edit item" open footer={null}>
      <Popconfirm title="Discard changes?" okText="Discard" cancelText="Keep">
        <Button>Close editor</Button>
      </Popconfirm>
    </Modal>
  ),
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);

    await userEvent.click(
      await body.findByRole('button', { name: 'Close editor' }),
    );
    const layer = await body.findByTestId('popover-popconfirm-content');

    await waitFor(() => {
      const box = layer.getBoundingClientRect();
      expect(box.width).toBeGreaterThan(0);
      const hit = canvasElement.ownerDocument.elementFromPoint(
        box.left + box.width / 2,
        box.top + box.height / 2,
      );
      expect(layer.contains(hit)).toBe(true);
    });
  },
};
