import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';
import { expect, waitFor, within } from 'storybook/test';

import { LegacyDesignScope } from '@synerise/ds-core';
import Modal from '@synerise/ds-modal';
import { toast } from '@synerise/nucleon/Toast';

import { NO_SNAPSHOT } from '../../utils/chromatic';

const TOAST_TITLE = 'Shown above the modal';

/**
 * Under `design="nucleon"` DSProvider mounts Nucleon's toast stack, lifted over every legacy
 * overlay. The legacy design keeps react-hot-toast, so the check runs under Nucleon only.
 */
const meta: Meta = {
  title: 'Introduction/DSProvider/Nucleon toaster',
  tags: ['nucleon-adapted'],
  parameters: { layout: 'padded', ...NO_SNAPSHOT },
};

export default meta;

export const ToastAboveLegacyModal: StoryObj = {
  render: () => (
    <LegacyDesignScope>
      <Modal open title="Legacy modal" />
    </LegacyDesignScope>
  ),
  play: async () => {
    if (document.documentElement.getAttribute('data-ds-design') !== 'nucleon') {
      return;
    }
    toast.info(TOAST_TITLE, { timeout: 0 });
    const card = await within(document.body).findByText(TOAST_TITLE);
    await waitFor(() => {
      const box = card.getBoundingClientRect();
      const topmost = document.elementFromPoint(
        box.left + box.width / 2,
        box.top + box.height / 2,
      );
      expect(card.closest('[data-slot="toast"]')?.contains(topmost)).toBe(true);
    });
    toast.close();
  },
};
