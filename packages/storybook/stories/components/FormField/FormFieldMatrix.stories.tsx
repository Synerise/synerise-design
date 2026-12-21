import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import { NUCLEON_MODE } from '../../utils/chromatic';
import { composeMatrixStories, StoryMatrix } from '../../utils/StoryMatrix';
import * as ContentAboveStories from './ContentAboveElement.stories';
import * as ContentBelowStories from './ContentBelowElement.stories';
import * as FormFieldStories from './FormField.stories';
import * as LabelStories from './Label.stories';

const VARIANTS = {
  ...composeMatrixStories(FormFieldStories),
  ...composeMatrixStories(LabelStories),
  ...composeMatrixStories(ContentAboveStories),
  ...composeMatrixStories(ContentBelowStories),
};

const meta: Meta = {
  title: 'Components/FormField/Matrix',
  // nucleon-adapted: the Nucleon interaction-test project runs this story too.
  tags: ['nucleon-adapted'],
  parameters: { layout: 'padded' },
};

export default meta;

/** Every FormField story and its parts, in both designs, so they need no snapshot of their own. */
export const FormFieldMatrix: StoryObj = {
  parameters: { ...NUCLEON_MODE },
  render: () => <StoryMatrix stories={VARIANTS} columns={2} />,
};
