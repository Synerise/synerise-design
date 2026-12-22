import { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';

import type { InlineSelectProps } from '@synerise/ds-inline-edit';
import InlineSelect from '@synerise/ds-inline-edit';

import { DATA_SOURCE } from './InlineSelect.data';
import InlineSelectMeta from './InlineSelect.stories';

export default {
  title: 'Components/InlineEdit/Tests',
  component: InlineSelect,
  tags: ['visualtests', 'nucleon-adapted'],
  ...InlineSelectMeta,
} as Meta<InlineSelectProps>;

type Story = StoryObj<InlineSelectProps>;

type Canvas = ReturnType<typeof within>;

/** The list's rows: legacy menu items, or Nucleon options. */
const listItems = (canvas: Canvas) => [
  ...canvas.queryAllByRole('menuitem'),
  ...canvas.queryAllByRole('option'),
];

export const InlineSelectOpened: Story = {
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement.parentElement!);

    await userEvent.click(canvas.getByText(args.placeholder!));
    await waitFor(() => {
      expect(listItems(canvas)).toHaveLength(DATA_SOURCE.length);
    });
  },
};

export const InlineSelectSelected: Story = {
  parameters: {
    test: {
      dangerouslyIgnoreUnhandledErrors: true,
    },
  },
  play: async ({ args, canvasElement }) => {
    const canvas = within(canvasElement.parentElement!);

    await userEvent.click(canvas.getByText(args.placeholder!));
    await waitFor(() => {
      expect(listItems(canvas)).toHaveLength(DATA_SOURCE.length);
      expect(canvas.getByText(DATA_SOURCE[1].text as string)).not.toHaveStyle({
        pointerEvents: 'none',
      });
    });

    await userEvent.click(canvas.getByText(DATA_SOURCE[1].text as string));
    await waitFor(() => expect(listItems(canvas)).toHaveLength(0));
    await waitFor(() => expect(DATA_SOURCE[1].onClick).toHaveBeenCalled());
    await waitFor(() => expect(args.onValueChange!).toHaveBeenCalled());
  },
};
