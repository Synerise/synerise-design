import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import { NUCLEON_MODE } from '../../utils/chromatic';
import { composeMatrixStories, StoryMatrix } from '../../utils/StoryMatrix';
import * as TagStories from './Tag.stories';

const VARIANTS = composeMatrixStories(TagStories, {
  exclude: {
    RemovableOnHover: 'its play hovers the tag, which a cell cannot do',
  },
});

const meta: Meta = {
  title: 'Components/Tags/Tag/Matrix',
  // nucleon-adapted: the Nucleon interaction-test project runs this story too.
  tags: ['nucleon-adapted'],
  parameters: { layout: 'padded' },
};

export default meta;

/** Every args-only Tag story, in both designs, so they need no snapshot of their own. */
export const TagMatrix: StoryObj = {
  parameters: { ...NUCLEON_MODE },
  render: () => <StoryMatrix stories={VARIANTS} columns={3} />,
};
