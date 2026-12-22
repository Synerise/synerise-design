import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import { NUCLEON_MODE } from '../../utils/chromatic';
import { composeMatrixStories, StoryMatrix } from '../../utils/StoryMatrix';
import * as ParagraphStories from './Paragraph.stories';
import * as TextStories from './Text.stories';
import * as TitleStories from './Title.stories';

const VARIANTS = {
  ...composeMatrixStories(TitleStories),
  ...composeMatrixStories(TextStories),
  ...composeMatrixStories(ParagraphStories),
};

const meta: Meta = {
  title: 'tokens/Typography/Matrix',
  // nucleon-adapted: the Nucleon interaction-test project runs this story too.
  tags: ['nucleon-adapted'],
  parameters: { layout: 'padded' },
};

export default meta;

/** Every Title, Text and Paragraph story, in both designs, so they need no snapshot of their own. */
export const TypographyMatrix: StoryObj = {
  parameters: { ...NUCLEON_MODE },
  render: () => <StoryMatrix stories={VARIANTS} columns={2} />,
};
