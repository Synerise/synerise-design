import { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import { Title as TitleComponent } from '@synerise/ds-typography';

import {
  CLASSNAME_ARG_CONTROL,
  fixedWrapper300,
  NUMBER_CONTROL,
  STRING_CONTROL,
} from '../../utils';
import { NO_SNAPSHOT } from '../../utils/chromatic';

export default {
  component: TitleComponent,
  // nucleon-adapted: the Nucleon interaction-test project runs these stories too.
  tags: ['nucleon-adapted'],
  // Every story is a cell of the matrix story, which carries the snapshots.
  parameters: { ...NO_SNAPSHOT },
  title: 'tokens/Typography/Title',
  decorators: [fixedWrapper300],
  argTypes: {
    children: STRING_CONTROL,
    className: CLASSNAME_ARG_CONTROL,
    level: NUMBER_CONTROL,
  },
  args: {
    level: 4,
    children: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit. ',
  },
} as Meta<typeof TitleComponent>;

export const Title: StoryObj<typeof TitleComponent> = {};

export const TitleWithEllipsis: StoryObj<typeof TitleComponent> = {
  args: {
    ellipsis: {
      tooltip: 'Tooltip shows only if text overflows',
    },
  },
};

export const TitleLevels: StoryObj<typeof TitleComponent> = {
  render: (args) => (
    <div>
      {([1, 2, 3, 4, 5, 6, 7] as const).map((level) => (
        <TitleComponent key={level} {...args} level={level}>
          Level {level}
        </TitleComponent>
      ))}
      <TitleComponent {...args} level={4} withoutMargin>
        Level 4 without margin
      </TitleComponent>
    </div>
  ),
};
