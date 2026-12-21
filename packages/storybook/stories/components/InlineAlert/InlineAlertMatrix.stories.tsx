import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import { NUCLEON_MODE } from '../../utils/chromatic';
import { composeMatrixStories, StoryMatrix } from '../../utils/StoryMatrix';
import * as InlineAlertStories from './InlineAlert.stories';

const VARIANTS = composeMatrixStories(InlineAlertStories);

const meta: Meta = {
  title: 'Components/Alert/InlineAlert/Matrix',
  // nucleon-adapted: the Nucleon interaction-test project runs this story too.
  tags: ['nucleon-adapted'],
  parameters: { layout: 'padded' },
};

export default meta;

/** Every InlineAlert story, in both designs, so they need no snapshot of their own. */
export const InlineAlertMatrix: StoryObj = {
  parameters: { ...NUCLEON_MODE },
  render: () => <StoryMatrix stories={VARIANTS} columns={2} />,
};
