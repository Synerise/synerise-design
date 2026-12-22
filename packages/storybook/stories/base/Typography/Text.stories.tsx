import { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import { Text as TextComponent } from '@synerise/ds-typography';

import {
  CLASSNAME_ARG_CONTROL,
  fixedWrapper300,
  STRING_CONTROL,
} from '../../utils';
import { NO_SNAPSHOT } from '../../utils/chromatic';

export default {
  component: TextComponent,
  // nucleon-adapted: the Nucleon interaction-test project runs these stories too.
  tags: ['nucleon-adapted'],
  // Every story is a cell of the matrix story, which carries the snapshots.
  parameters: { ...NO_SNAPSHOT },
  title: 'tokens/Typography/Text',
  decorators: [fixedWrapper300],
  argTypes: {
    children: STRING_CONTROL,
    className: CLASSNAME_ARG_CONTROL,
  },
  args: {
    size: 'medium',
    children:
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Quisque vehicula eget ipsum vel elementum. Interdum et malesuada fames ac ante ipsum primis.',
  },
} as Meta<typeof TextComponent>;

export const Text: StoryObj<typeof TextComponent> = {};

export const TextWithEllipsis: StoryObj<typeof TextComponent> = {
  args: {
    ellipsis: {
      tooltip: 'Tooltip shows only if text overflows',
    },
  },
};

export const TextSizes: StoryObj<typeof TextComponent> = {
  render: (args) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {(['medium', 'small', 'xsmall'] as const).map((size) => (
        <TextComponent key={size} {...args} size={size}>
          {size}
        </TextComponent>
      ))}
      <TextComponent {...args} strong>
        medium, strong
      </TextComponent>
    </div>
  ),
};
