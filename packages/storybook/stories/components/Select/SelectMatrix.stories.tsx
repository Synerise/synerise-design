import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import { fixedWrapper400 } from '../../utils';
import { NUCLEON_MODE } from '../../utils/chromatic';
import { composeMatrixStories, StoryMatrix } from '../../utils/StoryMatrix';
import * as SelectStories from './Select.stories';

const VARIANTS = composeMatrixStories(SelectStories, {
  exclude: {
    NoResults: 'opens its list on mount, which would cover the other cells',
    Loading: 'opens its list on mount, which would cover the other cells',
    PopupScroll: 'opens its list on mount, which would cover the other cells',
  },
  withoutDecorators: [fixedWrapper400],
});

const meta: Meta = {
  title: 'Components/Select/Matrix',
  // nucleon-adapted: the Nucleon interaction-test project runs this story too.
  tags: ['nucleon-adapted'],
  parameters: { layout: 'padded' },
};

export default meta;

/** Every closed Select story, so they need no snapshot of their own. */
export const SelectMatrix: StoryObj = {
  parameters: { ...NUCLEON_MODE },
  render: () => <StoryMatrix stories={VARIANTS} columns={3} />,
};
