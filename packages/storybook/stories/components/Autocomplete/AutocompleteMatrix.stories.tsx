import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import { NUCLEON_MODE } from '../../utils/chromatic';
import { composeMatrixStories, StoryMatrix } from '../../utils/StoryMatrix';
import * as AutocompleteStories from './Autocomplete.stories';

const VARIANTS = composeMatrixStories(AutocompleteStories, {
  exclude: {
    Suggestions:
      'opens the list in its play function, snapshotted in both designs',
    Loading: 'opens the list in its play function, snapshotted in both designs',
  },
});

const meta: Meta = {
  title: 'Components/InputElements/Autocomplete/Matrix',
  // nucleon-adapted: the Nucleon interaction-test project runs this story too.
  tags: ['nucleon-adapted'],
  parameters: { layout: 'padded' },
};

export default meta;

/** Every args-only Autocomplete story, in both designs, so they need no snapshot of their own. */
export const AutocompleteMatrix: StoryObj = {
  parameters: { ...NUCLEON_MODE },
  render: () => <StoryMatrix stories={VARIANTS} columns={2} />,
};
