import { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import { NUCLEON_MODE } from '../../utils/chromatic';
import { composeMatrixStories, StoryMatrix } from '../../utils/StoryMatrix';
import * as TextAreaStories from './TextArea.stories';

const VARIANTS = composeMatrixStories(TextAreaStories);

const meta: Meta = {
  title: 'Components/InputElements/TextArea/Matrix',
  // nucleon-adapted: the Nucleon interaction-test project runs this story too.
  tags: ['nucleon-adapted'],
  parameters: { layout: 'padded' },
};

export default meta;

/** Every TextArea story, so they need no snapshot of their own. */
export const TextAreaMatrix: StoryObj = {
  parameters: { ...NUCLEON_MODE },
  render: () => <StoryMatrix stories={VARIANTS} columns={3} />,
};
