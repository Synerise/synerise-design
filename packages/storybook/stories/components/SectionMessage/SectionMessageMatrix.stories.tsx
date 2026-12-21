import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import { NUCLEON_MODE } from '../../utils/chromatic';
import { composeMatrixStories, StoryMatrix } from '../../utils/StoryMatrix';
import * as SectionMessageStories from './SectionMessage.stories';

const VARIANTS = composeMatrixStories(SectionMessageStories, {
  exclude: {
    ModalWithSectionMessage:
      'A modal does not fit a cell; it keeps its own snapshot.',
  },
});

const meta: Meta = {
  title: 'Components/Alert/SectionMessage/Matrix',
  // nucleon-adapted: the Nucleon interaction-test project runs this story too.
  tags: ['nucleon-adapted'],
  parameters: { layout: 'padded' },
};

export default meta;

/** Every SectionMessage story, in both designs, so they need no snapshot of their own. */
export const SectionMessageMatrix: StoryObj = {
  parameters: { ...NUCLEON_MODE },
  render: () => <StoryMatrix stories={VARIANTS} columns={2} />,
};
