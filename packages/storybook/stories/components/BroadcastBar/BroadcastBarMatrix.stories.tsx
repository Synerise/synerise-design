import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import { NUCLEON_MODE } from '../../utils/chromatic';
import { composeMatrixStories, StoryMatrix } from '../../utils/StoryMatrix';
import * as BroadcastBarStories from './BroadcastBar.stories';

const VARIANTS = composeMatrixStories(BroadcastBarStories);

const meta: Meta = {
  title: 'Components/Alert/BroadcastBar/Matrix',
  // nucleon-adapted: the Nucleon interaction-test project runs this story too.
  tags: ['nucleon-adapted'],
  parameters: { layout: 'padded' },
};

export default meta;

/** Every BroadcastBar story, in both designs, so they need no snapshot of their own. */
export const BroadcastBarMatrix: StoryObj = {
  parameters: { ...NUCLEON_MODE },
  render: () => <StoryMatrix stories={VARIANTS} columns={2} />,
};
