import { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import { cardSelectWrapper } from '../../utils';
import { NUCLEON_MODE } from '../../utils/chromatic';
import { composeMatrixStories, StoryMatrix } from '../../utils/StoryMatrix';
import * as CardSelectStories from './CardSelect.stories';
import * as CardSelectGroupStories from './CardSelectGroup.stories';

const VARIANTS = composeMatrixStories(CardSelectStories, {
  withoutDecorators: [cardSelectWrapper],
});

const GROUP_VARIANTS = composeMatrixStories(CardSelectGroupStories);

const meta: Meta = {
  title: 'Components/CardSelect/Matrix',
  parameters: { layout: 'padded' },
};

export default meta;

/** Every single CardSelect story, so they need no snapshot of their own. */
export const CardSelectMatrix: StoryObj = {
  render: () => <StoryMatrix stories={VARIANTS} columns={4} />,
  parameters: { ...NUCLEON_MODE },
};

/** Every CardSelectGroup story, so they need no snapshot of their own. */
export const CardSelectGroupMatrix: StoryObj = {
  render: () => <StoryMatrix stories={GROUP_VARIANTS} />,
  parameters: { ...NUCLEON_MODE },
};
