import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import { NUCLEON_MODE } from '../../utils/chromatic';
import { composeMatrixStories, StoryMatrix } from '../../utils/StoryMatrix';
import * as BadgeStories from './Badge.stories';

const VARIANTS = composeMatrixStories(BadgeStories);

const meta: Meta = {
  title: 'Components/Badge/Matrix',
  // nucleon-adapted: the Nucleon interaction-test project runs this story too.
  tags: ['nucleon-adapted'],
  parameters: { layout: 'padded' },
};

export default meta;

/** Every Badge story, in both designs, so they need no snapshot of their own. */
export const BadgeMatrix: StoryObj = {
  parameters: { ...NUCLEON_MODE },
  render: () => <StoryMatrix stories={VARIANTS} columns={2} />,
};
