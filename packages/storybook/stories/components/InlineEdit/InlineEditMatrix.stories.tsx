import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import { NUCLEON_MODE } from '../../utils/chromatic';
import { centeredPaddedWrapper } from '../../utils/decorators';
import { composeMatrixStories, StoryMatrix } from '../../utils/StoryMatrix';
import * as InlineEditStories from './InlineEdit.stories';
import * as InlineSelectStories from './InlineSelect.stories';

const VARIANTS = {
  ...composeMatrixStories(InlineEditStories),
  ...composeMatrixStories(InlineSelectStories, {
    withoutDecorators: [centeredPaddedWrapper],
  }),
};

const meta: Meta = {
  title: 'Components/InlineEdit/Matrix',
  // nucleon-adapted: the Nucleon interaction-test project runs this story too.
  tags: ['nucleon-adapted'],
  parameters: { layout: 'padded' },
};

export default meta;

/** Every InlineEdit and InlineSelect story, in both designs, so they need no snapshot of their own. */
export const InlineEditMatrix: StoryObj = {
  parameters: { ...NUCLEON_MODE },
  render: () => <StoryMatrix stories={VARIANTS} columns={2} />,
};
