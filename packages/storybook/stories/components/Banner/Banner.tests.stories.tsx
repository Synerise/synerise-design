import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import Banner from '@synerise/ds-banner';

import { fixedWrapper1200 } from '../../utils';
import { NO_SNAPSHOT } from '../../utils/chromatic';
import {
  type BannerStoryArgs,
  DESCRIPTION,
  NEWS,
  TITLE,
  toBannerProps,
} from './Banner.data';

/**
 * Interaction tests for ds-banner, run by `storybook_interaction_tests`. Each ends in a state
 * `BannerMatrix` already snapshots, so none takes a snapshot of its own.
 */
const meta: Meta<BannerStoryArgs> = {
  title: 'Components/Banner Tests',
  component: Banner as Meta<BannerStoryArgs>['component'],
  render: (args) => <Banner {...toBannerProps(args)} />,
  tags: ['visualtests'],
  parameters: { layout: 'padded' },
  decorators: [fixedWrapper1200],
};

export default meta;

type Story = StoryObj<BannerStoryArgs>;

const WAIT_FOR_OPTIONS = { timeout: 2000 };

export const ExpandAndCollapse: Story = {
  args: {
    barAction: 'expand',
    ...NEWS.feature,
    title: TITLE,
    expandedTitle: 'Predictive categorization',
    description: DESCRIPTION,
    onExpandedChange: fn(),
  },
  parameters: { ...NO_SNAPSHOT },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole('button', { name: /show more/i });
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(canvas.queryByText(DESCRIPTION)).not.toBeInTheDocument();

    await userEvent.click(toggle);
    await expect(args.onExpandedChange).toHaveBeenCalledWith(true);
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await waitFor(
      () => expect(canvas.getByText(DESCRIPTION)).toBeVisible(),
      WAIT_FOR_OPTIONS,
    );
    await waitFor(
      () => expect(canvas.getByText('Predictive categorization')).toBeVisible(),
      WAIT_FOR_OPTIONS,
    );
    await expect(toggle).toHaveFocus();

    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await waitFor(
      () => expect(canvas.queryByText(DESCRIPTION)).not.toBeInTheDocument(),
      WAIT_FOR_OPTIONS,
    );
    await waitFor(
      () => expect(canvas.getByText(TITLE)).toBeVisible(),
      WAIT_FOR_OPTIONS,
    );
    await expect(toggle).toHaveFocus();
  },
};

export const ReadMoreLink: Story = {
  args: {
    barAction: 'readMore',
    readMore: { href: 'https://design.synerise.com', target: '_blank' },
    ...NEWS.feature,
    title: TITLE,
  },
  parameters: { ...NO_SNAPSHOT },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole('link', { name: /learn more/i });

    await expect(link).toHaveAttribute('href', 'https://design.synerise.com');
    await expect(link).toHaveAttribute('target', '_blank');
    await expect(link.getAttribute('rel')).toContain('noopener');
    await expect(link).toHaveAccessibleName(/opens in a new tab/i);
  },
};

export const Dismiss: Story = {
  args: {
    ...NEWS.information,
    title: TITLE,
    onClose: fn(),
  },
  parameters: { ...NO_SNAPSHOT },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    await userEvent.click(canvas.getByRole('button', { name: 'Close' }));

    await expect(args.onClose).toHaveBeenCalledTimes(1);
  },
};

/**
 * The illustration glyph fills the 30 px icon slot in both designs: under Nucleon, ds-icon puts
 * Nucleon's own icon span between the `.ds-icon` root and the svg.
 */
export const IllustrationFillsIconSlot: Story = {
  // nucleon-adapted: the Nucleon interaction-test project runs this story too.
  tags: ['nucleon-adapted'],
  args: { ...NEWS.feature, title: TITLE },
  parameters: { ...NO_SNAPSHOT },
  play: async ({ canvasElement }) => {
    const slot = canvasElement.querySelector<HTMLElement>('.ds-banner-icon');
    const svg = slot?.querySelector('svg');
    await expect(svg).toBeTruthy();
    const slotBox = slot?.getBoundingClientRect();
    const svgBox = svg?.getBoundingClientRect();
    await expect({
      width: svgBox?.width,
      height: svgBox?.height,
      left: svgBox?.left,
      top: svgBox?.top,
    }).toEqual({
      width: 30,
      height: 30,
      left: slotBox?.left,
      top: slotBox?.top,
    });
  },
};
