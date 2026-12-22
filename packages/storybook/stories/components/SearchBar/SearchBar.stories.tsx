import { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';
import { useArgs } from 'storybook/preview-api';

import Icon, { SearchM } from '@synerise/ds-icon';
import SearchBar, { SearchBarProps } from '@synerise/ds-search-bar';

import {
  BOOLEAN_CONTROL,
  fixedWrapper300,
  REACT_NODE_AS_STRING,
  STRING_CONTROL,
} from '../../utils';
import { NO_SNAPSHOT, NUCLEON_MODE } from '../../utils/chromatic';

type Story = StoryObj<SearchBarProps>;

export default {
  component: SearchBar,
  title: 'Components/Search/SearchBar',
  tags: ['autodocs', 'nucleon-adapted'],
  decorators: [fixedWrapper300],
  render: (args) => {
    const [{ value }, updateArgs] = useArgs();
    const handleClearInput = () => {
      updateArgs({ value: '' });
    };
    const handleSearchChange = (newValue: string) => {
      updateArgs({ value: newValue });
    };
    return (
      <SearchBar
        {...args}
        value={value}
        onClearInput={handleClearInput}
        onSearchChange={handleSearchChange}
      />
    );
  },
  argTypes: {
    disabled: BOOLEAN_CONTROL,
    borderRadius: BOOLEAN_CONTROL,
    autofocus: BOOLEAN_CONTROL,
    placeholder: STRING_CONTROL,
    valuePrefix: STRING_CONTROL,
    clearTooltip: REACT_NODE_AS_STRING,
  },
  args: {
    iconLeft: <Icon component={<SearchM />} />,
    placeholder: 'Placeholder',
    clearTooltip: 'Clear',
  },
} as Meta<SearchBarProps>;

export const Default: Story = { parameters: { ...NO_SNAPSHOT } };
export const Autofocus: Story = {
  args: {
    autofocus: true,
  },
  parameters: { ...NO_SNAPSHOT },
};
export const Populated: Story = {
  args: {
    value: 'Search query',
  },
  parameters: { ...NO_SNAPSHOT },
};

const MATRIX_ROWS: { name: string; props: Partial<SearchBarProps> }[] = [
  { name: 'Empty', props: {} },
  { name: 'No icon', props: { iconLeft: undefined } },
  { name: 'Value + clear', props: { value: 'Search query' } },
  { name: 'Prefix + clear', props: { valuePrefix: 'Name:' } },
  { name: 'Prefix + value', props: { valuePrefix: 'Name:', value: 'Ann' } },
  {
    name: 'Node placeholder',
    props: {
      placeholder: (
        <span>
          Search for object or type <kbd>/</kbd> to show actions
        </span>
      ),
    },
  },
  { name: 'Disabled', props: { value: 'Search query', disabled: true } },
];

/** Every state in one snapshot, in both designs. */
export const SearchBarMatrix: Story = {
  render: (args) => (
    <div style={{ display: 'grid', gap: 16 }}>
      {MATRIX_ROWS.map(({ name, props }) => (
        <div key={name}>
          <div style={{ marginBottom: 4 }}>{name}</div>
          <SearchBar
            {...args}
            value=""
            onSearchChange={() => {}}
            onClearInput={() => {}}
            {...props}
          />
        </div>
      ))}
    </div>
  ),
  parameters: { ...NUCLEON_MODE },
};
