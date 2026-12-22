import { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import type { CardTabProps, CardTabsProps } from '@synerise/ds-card-tabs';

import { sleep } from '../../utils';
import CardTabsMeta, { Default } from './CardTabs.stories';

export default {
  ...CardTabsMeta,
  title: 'Components/CardTabs/Tests',
  tags: ['visualtests', 'nucleon-adapted'],
} as Meta<CardTabsProps>;

export const OpenContextMenu: StoryObj<CardTabProps & CardTabProps> = {
  ...Default,
  parameters: {
    pseudo: {
      hover: true,
    },
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement.parentElement!);
    const body = within(canvasElement.ownerDocument.body);
    await sleep(400);
    const tab = canvas.getAllByTestId('card-tab-container')[0];

    const contextMenuIcon = within(tab).getByTestId('ds-card-tabs-contextmenu');

    await userEvent.click(contextMenuIcon);

    await waitFor(() =>
      expect(
        body
          .getAllByRole('menuitem')
          .filter((item) => item.textContent?.trim()),
      ).toHaveLength(3),
    );
    await waitFor(() => expect(body.getAllByRole('menuitem')[0]).toBeVisible());
  },
};
