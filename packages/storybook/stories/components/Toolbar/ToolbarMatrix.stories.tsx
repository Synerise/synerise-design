import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import { NUCLEON_MODE } from '../../utils/chromatic';
import { composeMatrixStories, StoryMatrix } from '../../utils/StoryMatrix';
import * as ToolbarStories from './Toolbar.stories';

const VARIANTS = composeMatrixStories(ToolbarStories);

const meta: Meta = {
  title: 'Components/Toolbar/Matrix',
  // nucleon-adapted: the Nucleon interaction-test project runs this story too.
  tags: ['nucleon-adapted'],
  parameters: { layout: 'padded' },
};

export default meta;

/** Every Toolbar story, in both designs, so they need no snapshot of their own. */
export const ToolbarMatrix: StoryObj = {
  parameters: { ...NUCLEON_MODE },
  render: () => <StoryMatrix stories={VARIANTS} columns={1} />,
};
