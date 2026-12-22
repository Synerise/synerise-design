import { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import { centeredPaddedWrapper } from '../../utils';
import { NUCLEON_MODE } from '../../utils/chromatic';
import { composeMatrixStories, StoryMatrix } from '../../utils/StoryMatrix';
import * as PasswordInputStories from './PasswordInput.stories';

const VARIANTS = composeMatrixStories(PasswordInputStories, {
  withoutDecorators: [centeredPaddedWrapper],
});

const meta: Meta = {
  title: 'Components/InputElements/PasswordInput/Matrix',
  // nucleon-adapted: the Nucleon interaction-test project runs this story too.
  tags: ['nucleon-adapted'],
  parameters: { layout: 'padded' },
};

export default meta;

/** Every PasswordInput story, so they need no snapshot of their own. */
export const PasswordInputMatrix: StoryObj = {
  parameters: { ...NUCLEON_MODE },
  render: () => <StoryMatrix stories={VARIANTS} columns={3} />,
};
