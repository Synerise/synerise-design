import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import Skeleton, {
  CheckboxSkeleton,
  DropdownSkeleton,
  OrderedListSkeleton,
  SkeletonAvatar,
} from '@synerise/ds-skeleton';

import {
  CLASSNAME_ARG_CONTROL,
  controlFromOptionsArray,
  fixedWrapper200,
  NUMBER_CONTROL,
} from '../../utils';
import { NO_SNAPSHOT } from '../../utils/chromatic';

export default {
  title: 'Components/Skeleton',
  // nucleon-adapted: the Nucleon interaction-test project runs these stories too.
  tags: ['autodocs', 'nucleon-adapted'],
  // Every story is a cell of the matrix story, which carries the snapshots.
  parameters: { ...NO_SNAPSHOT },
  component: Skeleton,
  decorators: [fixedWrapper200],
  argTypes: {
    className: CLASSNAME_ARG_CONTROL,
    size: { ...controlFromOptionsArray('select', ['S', 'M', 'L']) },
    width: { ...controlFromOptionsArray('select', ['M', 'L']) },
    height: NUMBER_CONTROL,
    numberOfSkeletons: NUMBER_CONTROL,
  },
} as Meta<typeof Skeleton>;

type Story = StoryObj<typeof Skeleton>;

export const Default: Story = {
  args: {
    size: 'S',
    width: 'M',
    height: 24,
    numberOfSkeletons: 2,
  },
};

export const Large: Story = {
  args: { size: 'L', numberOfSkeletons: 3 },
};

export const Parts: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
      <SkeletonAvatar size="M" />
      <SkeletonAvatar size="M" shape="square" />
      <OrderedListSkeleton numberOfSkeletons={3} />
      <DropdownSkeleton />
      <CheckboxSkeleton />
    </div>
  ),
};
