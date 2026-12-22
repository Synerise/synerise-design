import { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import { NUCLEON_MODE } from '../../utils/chromatic';
import { composeMatrixStories, StoryMatrix } from '../../utils/StoryMatrix';
import * as SearchInputStories from './SearchInput.stories';

const VARIANTS = composeMatrixStories(SearchInputStories);

const meta: Meta = {
  title: 'Components/Search/Matrix',
  parameters: { layout: 'padded' },
  tags: ['nucleon-adapted'],
};

export default meta;

/** Every SearchInput story, so they need no snapshot of their own. */
export const SearchInputMatrix: StoryObj = {
  render: () => <StoryMatrix stories={VARIANTS} columns={2} />,
  parameters: { ...NUCLEON_MODE },
};
