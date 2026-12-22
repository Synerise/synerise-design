import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import { NUCLEON_MODE } from '../../utils/chromatic';
import { composeMatrixStories, StoryMatrix } from '../../utils/StoryMatrix';
import * as CardStories from './Card.stories';

const VARIANTS = composeMatrixStories(CardStories, {
  exclude: {
    withLayout: 'a full page layout with sidebars does not fit a cell',
  },
});

const meta: Meta = {
  title: 'Components/Card/Matrix',
  // nucleon-adapted: the Nucleon interaction-test project runs this story too.
  tags: ['nucleon-adapted'],
  parameters: { layout: 'padded' },
};

export default meta;

/** Every args-only Card story, in both designs, so they need no snapshot of their own. */
export const CardMatrix: StoryObj = {
  parameters: { ...NUCLEON_MODE },
  render: () => <StoryMatrix stories={VARIANTS} columns={2} />,
};
