import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import { NUCLEON_MODE } from '../../utils/chromatic';
import { composeMatrixStories, StoryMatrix } from '../../utils/StoryMatrix';
import * as ListItemStories from './ListItem.stories';

const VARIANTS = composeMatrixStories(ListItemStories, {
  exclude: {
    NestedInDropdown: 'an interactive tree demo; its rows are in other cells',
    WithLongSubMenu: 'a 40-row sub-menu does not fit a cell',
  },
});

const meta: Meta = {
  title: 'Components/ListItem/Matrix',
  // nucleon-adapted: the Nucleon interaction-test project runs this story too.
  tags: ['nucleon-adapted'],
  parameters: { layout: 'padded' },
};

export default meta;

/** Every args-only ListItem story, in both designs, so they need no snapshot of their own. */
export const ListItemMatrix: StoryObj = {
  parameters: { ...NUCLEON_MODE },
  render: () => <StoryMatrix stories={VARIANTS} columns={3} />,
};
