import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import { NUCLEON_MODE } from '../../utils/chromatic';
import { composeMatrixStories, StoryMatrix } from '../../utils/StoryMatrix';
import * as TabsStories from './Tabs.stories';

const VARIANTS = composeMatrixStories(TabsStories, {
  exclude: {
    WithIconsAndTooltip: 'its play ends with the tooltip open',
    WithHiddenTabsOverflow: 'behaviour only; WithHiddenTabs shows the state',
  },
});

const meta: Meta = {
  title: 'Components/Tabs/Matrix',
  // nucleon-adapted: the Nucleon interaction-test project runs this story too.
  tags: ['nucleon-adapted'],
  parameters: { layout: 'padded' },
};

export default meta;

/** Every args-only Tabs story, in both designs, so they need no snapshot of their own. */
export const TabsMatrix: StoryObj = {
  parameters: { ...NUCLEON_MODE },
  render: () => <StoryMatrix stories={VARIANTS} columns={2} />,
};
