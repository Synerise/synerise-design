import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import { NUCLEON_MODE } from '../../utils/chromatic';
import { composeMatrixStories, StoryMatrix } from '../../utils/StoryMatrix';
import * as CodeSnippetStories from './CodeSnippet.stories';

const COLOURED =
  'Nucleon colours a block with the app’s Monaco, which Storybook does not configure: it keeps its own legacy snapshot.';

const VARIANTS = composeMatrixStories(CodeSnippetStories, {
  exclude: {
    MultiLine: COLOURED,
    MultiLineWithHiddenExpandAndCopyButton: COLOURED,
    MultiLineExpanded: COLOURED,
  },
});

const meta: Meta = {
  title: 'Components/CodeSnippet/Matrix',
  // nucleon-adapted: the Nucleon interaction-test project runs this story too.
  tags: ['nucleon-adapted'],
  parameters: { layout: 'padded' },
};

export default meta;

/** Every uncoloured CodeSnippet story, in both designs, so they need no snapshot of their own. */
export const CodeSnippetMatrix: StoryObj = {
  parameters: { ...NUCLEON_MODE },
  render: () => <StoryMatrix stories={VARIANTS} columns={2} />,
};
