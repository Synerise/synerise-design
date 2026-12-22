import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import { NUCLEON_MODE } from '../../utils/chromatic';
import { composeMatrixStories, StoryMatrix } from '../../utils/StoryMatrix';
import * as ToastStories from './Toast.stories';

const VARIANTS = composeMatrixStories(ToastStories, {
  exclude: {
    ShowToast: 'A button that shows a live toast; its tests cover it.',
  },
});

const meta: Meta = {
  title: 'Components/Toast/Matrix',
  // nucleon-adapted: the Nucleon interaction-test project runs this story too.
  tags: ['nucleon-adapted'],
  parameters: { layout: 'padded' },
};

export default meta;

/** Every Toast story, in both designs, so they need no snapshot of their own. */
export const ToastMatrix: StoryObj = {
  parameters: { ...NUCLEON_MODE },
  render: () => <StoryMatrix stories={VARIANTS} columns={2} />,
};
