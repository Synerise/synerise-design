import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import { centeredPaddedWrapper } from '../../utils';
import { NUCLEON_MODE } from '../../utils/chromatic';
import { composeMatrixStories, StoryMatrix } from '../../utils/StoryMatrix';
import * as StatusStories from './Status.stories';

// The meta's centring decorator fills the viewport, so a cell renders without it.
const VARIANTS = composeMatrixStories(StatusStories, {
  withoutDecorators: [centeredPaddedWrapper],
});

const meta: Meta = {
  title: 'Components/Status/Matrix',
  // nucleon-adapted: the Nucleon interaction-test project runs this story too.
  tags: ['nucleon-adapted'],
  parameters: { layout: 'padded' },
};

export default meta;

/** Every Status story, in both designs, so they need no snapshot of their own. */
export const StatusMatrix: StoryObj = {
  parameters: { ...NUCLEON_MODE },
  render: () => <StoryMatrix stories={VARIANTS} columns={2} />,
};
