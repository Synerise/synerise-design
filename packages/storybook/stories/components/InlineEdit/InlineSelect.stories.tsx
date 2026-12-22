import { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';
import { fn } from 'storybook/test';

import type { InlineSelectProps } from '@synerise/ds-inline-edit';
import { InlineSelect } from '@synerise/ds-inline-edit';

import {
  BOOLEAN_CONTROL,
  CLASSNAME_ARG_CONTROL,
  centeredPaddedWrapper,
  STRING_CONTROL,
  STYLE_ARG_CONTROL,
} from '../../utils';
import { NO_SNAPSHOT } from '../../utils/chromatic';
import { DATA_SOURCE, RICH_DATA_SOURCE } from './InlineSelect.data';

export default {
  title: 'Components/InlineEdit',
  component: InlineSelect,
  // nucleon-adapted: the Nucleon interaction-test project runs these stories too.
  tags: ['autodocs', 'nucleon-adapted'],
  parameters: {
    layout: 'fullscreen',
    // InlineEditMatrix shows every story in both designs.
    ...NO_SNAPSHOT,
  },
  decorators: [centeredPaddedWrapper],
  render: (args) => {
    return <InlineSelect {...args} />;
  },
  argTypes: {
    className: CLASSNAME_ARG_CONTROL,
    style: STYLE_ARG_CONTROL,
    autoFocus: BOOLEAN_CONTROL,
    disabled: BOOLEAN_CONTROL,
    expanded: BOOLEAN_CONTROL,
    hideIcon: BOOLEAN_CONTROL,
    error: BOOLEAN_CONTROL,
    tooltipTitle: STRING_CONTROL,
    initialValue: STRING_CONTROL,
    placeholder: STRING_CONTROL,
  },
  args: {
    input: {
      name: 'name-of-input',
      value: '',
      maxLength: 120,
    },
    placeholder: 'Placeholder',
    dataSource: DATA_SOURCE,
    onValueChange: fn(),
  },
} as Meta<InlineSelectProps>;

type Story = StoryObj<InlineSelectProps>;

export const DefaultInlineSelect: Story = {
  name: 'InlineSelect',
};

export const SmallInlineSelect: Story = {
  args: { size: 'small', initialValue: 'Option two' },
};

export const ErrorInlineSelect: Story = {
  args: { error: true },
};

export const DisabledInlineSelect: Story = {
  args: { disabled: true },
};

/** Items with icons: Nucleon options show a label only, so this one stays legacy under Nucleon. */
export const RichItemsInlineSelect: Story = {
  args: { dataSource: RICH_DATA_SOURCE },
};
