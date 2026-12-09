import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';
import { fn } from 'storybook/test';

import Banner from '@synerise/ds-banner';

import { controlFromOptionsArray, fixedWrapper1200 } from '../../utils';
import { NO_SNAPSHOT } from '../../utils/chromatic';
import {
  ACTIONS,
  type BannerStoryArgs,
  DESCRIPTION,
  ILLUSTRATION,
  NEWS,
  ORANGE_GRADIENT,
  PAGE_BACKGROUND,
  SMALL_ILLUSTRATION,
  TITLE,
  toBannerProps,
  VIOLET_GRADIENT,
} from './Banner.data';

/**
 * Single variants for the docs page and controls. `BannerMatrix` snapshots every state, so these
 * opt out of Chromatic.
 */
const meta: Meta<BannerStoryArgs> = {
  component: Banner as Meta<BannerStoryArgs>['component'],
  render: (args) => <Banner {...toBannerProps(args)} />,
  title: 'Components/Banner',
  parameters: { layout: 'centered' },
  decorators: [fixedWrapper1200],
  argTypes: {
    variant: controlFromOptionsArray('inline-radio', ['outlined', 'elevated']),
    barAction: controlFromOptionsArray('inline-radio', [
      'none',
      'expand',
      'readMore',
    ]),
    icon: { control: false },
    image: { control: false },
    actions: { control: false },
    texts: { control: false },
  },
  args: {
    onClose: fn(),
    ...NEWS.feature,
    title: TITLE,
    description: DESCRIPTION,
  },
};

export default meta;

type Story = StoryObj<BannerStoryArgs>;

export const Expandable: Story = {
  args: { barAction: 'expand', onExpandedChange: fn() },
  parameters: { ...NO_SNAPSHOT },
};

export const ExpandableWithImage: Story = {
  args: {
    barAction: 'expand',
    image: ILLUSTRATION,
    actions: ACTIONS,
    onExpandedChange: fn(),
  },
  parameters: { ...NO_SNAPSHOT },
};

export const ExpandedByDefault: Story = {
  args: {
    barAction: 'expand',
    defaultExpanded: true,
    image: ILLUSTRATION,
    actions: ACTIONS,
  },
  parameters: { ...NO_SNAPSHOT },
};

export const ReadMore: Story = {
  args: {
    barAction: 'readMore',
    readMore: { href: 'https://design.synerise.com', target: '_blank' },
    ...NEWS.feature,
  },
  parameters: { ...NO_SNAPSHOT },
};

/** No toggle and no link: the content is always shown (e.g. a feature switch in a form). */
export const Static: Story = {
  args: {
    icon: undefined,
    label: undefined,
    onClose: undefined,
    title: 'Grouping feed attributes',
    image: SMALL_ILLUSTRATION,
    actions: ACTIONS,
  },
  parameters: { ...NO_SNAPSHOT },
};

export const StaticBar: Story = {
  args: {
    ...NEWS.information,
    description: undefined,
  },
  parameters: { ...NO_SNAPSHOT },
};

export const Elevated: Story = {
  args: { variant: 'elevated', barAction: 'expand' },
  decorators: [
    (Story) => (
      <div style={{ padding: 24, background: PAGE_BACKGROUND }}>
        <Story />
      </div>
    ),
  ],
  parameters: { ...NO_SNAPSHOT },
};

export const WithGradient: Story = {
  args: {
    variant: 'elevated',
    barAction: 'readMore',
    readMore: { href: 'https://design.synerise.com', target: '_blank' },
    background: ORANGE_GRADIENT,
  },
  parameters: { ...NO_SNAPSHOT },
};

export const WithDifferentGradients: Story = {
  args: {
    barAction: 'expand',
    image: ILLUSTRATION,
    background: { collapsed: ORANGE_GRADIENT, expanded: VIOLET_GRADIENT },
  },
  parameters: { ...NO_SNAPSHOT },
};

/** Several announcements are several banners. */
export const Stacked: Story = {
  render: (args) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <Banner {...toBannerProps({ ...args, barAction: 'expand' })} />
      <Banner
        {...toBannerProps({
          ...args,
          ...NEWS.warning,
          barAction: 'readMore',
          readMore: { href: 'https://design.synerise.com', target: '_blank' },
        })}
      />
    </div>
  ),
  parameters: { ...NO_SNAPSHOT },
};
