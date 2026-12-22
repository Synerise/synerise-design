import type { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';
import { fn } from 'storybook/test';

import type { SelectProps } from '@synerise/ds-select';
import Select from '@synerise/ds-select';

import {
  BOOLEAN_CONTROL,
  CLASSNAME_ARG_CONTROL,
  controlFromOptionsArray,
  fixedWrapper400,
  NUMBER_CONTROL,
  REACT_NODE_AS_STRING,
  STRING_CONTROL,
} from '../../utils';
import { NO_SNAPSHOT } from '../../utils/chromatic';
import { Label as AddonLabel } from '../Input/Input.styles';
import { MANY_OPTIONS, OPTIONS, SelectWithState } from './data';

const { Option } = Select;

const meta: Meta<SelectProps> = {
  title: 'Components/Select',
  component: Select,
  // nucleon-adapted: the Nucleon interaction-test project runs these stories too.
  tags: ['nucleon-adapted'],
  // No `autodocs` tag: Select.mdx is the attached docs (Overview) page. Having
  // both a custom `<Meta of>` MDX and the autodocs tag makes Storybook fail to start.
  decorators: [fixedWrapper400],
  render: (args) => <SelectWithState {...args} />,
  argTypes: {
    mode: {
      ...controlFromOptionsArray('select', ['single', 'multiple', 'tags']),
      mapping: { single: undefined, multiple: 'multiple', tags: 'tags' },
    },
    size: controlFromOptionsArray('select', ['default', 'large']),
    showSearch: BOOLEAN_CONTROL,
    allowClear: BOOLEAN_CONTROL,
    loading: BOOLEAN_CONTROL,
    disabled: BOOLEAN_CONTROL,
    readOnly: BOOLEAN_CONTROL,
    error: BOOLEAN_CONTROL,
    grey: BOOLEAN_CONTROL,
    dropdownMatchSelectWidth: BOOLEAN_CONTROL,
    placeholder: REACT_NODE_AS_STRING,
    label: REACT_NODE_AS_STRING,
    description: REACT_NODE_AS_STRING,
    errorText: REACT_NODE_AS_STRING,
    tooltip: REACT_NODE_AS_STRING,
    clearTooltip: STRING_CONTROL,
    optionFilterProp: STRING_CONTROL,
    optionLabelProp: STRING_CONTROL,
    listHeight: NUMBER_CONTROL,
    notFoundContent: REACT_NODE_AS_STRING,
    className: CLASSNAME_ARG_CONTROL,
    // ── antd-parity props (reinstated for consumer back-compat) ──
    searchValue: STRING_CONTROL,
    maxLength: NUMBER_CONTROL,
    listItemHeight: NUMBER_CONTROL,
    tabIndex: NUMBER_CONTROL,
    maxTagCount: controlFromOptionsArray('select', [
      undefined,
      1,
      2,
      3,
      'responsive',
    ]),
    maxTagTextLength: NUMBER_CONTROL,
    showArrow: BOOLEAN_CONTROL,
    autoFocus: BOOLEAN_CONTROL,
    popupClassName: CLASSNAME_ARG_CONTROL,
    // Non-control props (objects / render fns / handlers)
    options: { control: false },
    children: { control: false },
    value: { control: false },
    defaultValue: { control: false },
    filterOption: { control: false },
    tokenSeparators: { control: false },
    dropdownRender: { control: false },
    dropdownStyle: { control: false },
    dropdownClassName: { control: false },
    getPopupContainer: { control: false },
    selectorStyle: { control: false },
    prefixel: { control: false },
    suffixel: { control: false },
    clearIcon: { control: false },
    rowKey: { control: false },
    style: { control: false },
    id: { control: false },
    onChange: { control: false },
    onSelect: { control: false },
    onDeselect: { control: false },
    onSearch: { control: false },
    onBlur: { control: false },
    onFocus: { control: false },
    onDropdownVisibleChange: { control: false },
    onPopupScroll: { control: false },
    // accepted for antd back-compat; no runtime effect
    defaultActiveFirstOption: { control: false },
    // antd-parity handlers / nodes / objects (no control widget)
    onClear: { control: false },
    onClick: { control: false },
    onInputKeyDown: { control: false },
    onKeyDown: { control: false },
    suffixIcon: { control: false },
    maxTagPlaceholder: { control: false },
    dropdownAlign: { control: false },
    open: { control: false },
    defaultOpen: { control: false },
    placement: { control: false },
  },
  args: {
    label: 'Select',
    description: 'Description',
    placeholder: 'Placeholder',
    options: OPTIONS,
    allowClear: true,
    onChange: fn(),
  },
};

export default meta;

type Story = StoryObj<SelectProps>;

// ── Baseline story names (kept so Chromatic diffs against the existing snapshots) ──

/** Single-select. */
export const Default: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: { defaultValue: 'a' },
};

/** No clear button: under `design="nucleon"` a plain list renders Nucleon's Select, not its Combobox. */
export const WithoutClear: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: { allowClear: false, defaultValue: 'b' },
};

/** Just the selector, without the FormField chrome (`raw`). */
export const RawSelectExample: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: { raw: true, defaultValue: 'a' },
};

/** Label, description, tooltip and an error message together. */
export const LabelDescriptionAndError: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    defaultValue: 'a',
    tooltip: 'Label tooltip',
    errorText: 'Error message content',
    error: true,
  },
};

/** `mode="multiple"` — selected values render as removable chips. */
export const MultipleMode: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    mode: 'multiple',
    defaultValue: ['a', 'b'],
    placeholder: 'Select options',
  },
};

/** Empty dropdown showing the not-found content. */
export const NoResults: Story = {
  args: { options: [], defaultOpen: true, notFoundContent: 'No results' },
};

/** Addon nodes rendered before / after the selector. */
export const WithPrefixAndSuffix: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    prefixel: <AddonLabel>Prefix</AddonLabel>,
    suffixel: <AddonLabel>Suffix</AddonLabel>,
    placeholder: 'Select options',
  },
};

/** `loading` shows a spinner inside the dropdown while options load. */
export const Loading: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: { loading: true, defaultOpen: true },
};

// ── New stories (beyond the baseline set) ──────────────────────────────────────

/** Options provided declaratively via `<Select.Option>` children. */
export const WithOptionChildren: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: { options: undefined },
  render: (args) => (
    <SelectWithState {...args}>
      <Option value="a">Option A</Option>
      <Option value="b">Option B</Option>
      <Option value="c">Option C</Option>
    </SelectWithState>
  ),
};

/** `mode="tags"` — free-text entry via Enter / `tokenSeparators`. */
export const Tags: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    mode: 'tags',
    tokenSeparators: [','],
    placeholder: 'Type and press Enter',
  },
};

/** `showSearch` — type in the selector to filter options. */
export const WithSearch: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: { showSearch: true, placeholder: 'Search…' },
};

/** `disabled` blocks interaction and prevents the dropdown from opening. */
export const Disabled: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: { disabled: true, defaultValue: 'a' },
};

/**
 * `maxTagCount` renders only the first N chips and collapses the rest into an
 * overflow chip. `maxTagPlaceholder` customises its content — here a function of
 * the omitted options.
 */
export const MaxTagCount: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    mode: 'multiple',
    defaultValue: ['a', 'b', 'c', 'd', 'e'],
    maxTagCount: 2,
    maxTagPlaceholder: (omitted) => `+${omitted.length} more`,
    placeholder: 'Select options',
  },
};

/**
 * `maxTagCount="responsive"` fits as many chips as the selector width allows on a
 * single line and collapses the rest into the overflow chip — recomputed live as
 * the selector resizes. Drag the bottom-right handle of the box to try it.
 */
export const MaxTagCountResponsive: Story = {
  parameters: { ...NO_SNAPSHOT },
  decorators: [
    (Story) => (
      <div
        style={{
          width: 420,
          minWidth: 120,
          maxWidth: '100%',
          padding: 8,
          resize: 'horizontal',
          overflow: 'auto',
          border: '1px dashed #c4cdd5',
          borderRadius: 3,
        }}
      >
        {Story()}
      </div>
    ),
  ],
  args: {
    mode: 'multiple',
    defaultValue: ['a', 'b', 'c', 'd', 'e', 'g'],
    maxTagCount: 'responsive',
    placeholder: 'Select options',
    description: 'Resize the dashed box — the chip count follows the width.',
  },
};

/** `maxTagTextLength` truncates long chip labels with an ellipsis. */
export const MaxTagTextLength: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    mode: 'multiple',
    defaultValue: ['f', 'a'],
    maxTagTextLength: 10,
    placeholder: 'Select options',
  },
};

/**
 * `onPopupScroll` fires as the option list scrolls — pair it with a paged
 * `onSearch` to fetch more options. Scroll the open dropdown and watch the
 * Actions panel.
 */
export const PopupScroll: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    defaultOpen: true,
    listHeight: 120,
    onPopupScroll: fn(),
    placeholder: 'Scroll the dropdown',
  },
};

/**
 * The option list is virtualised: only the rows in view (plus overscan) are in
 * the DOM, so several hundred options cost the same as a handful. `listHeight`
 * sizes the viewport and `listItemHeight` the row.
 */
export const ManyOptions: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    showSearch: true,
    placeholder: 'Search 500 options',
    options: MANY_OPTIONS,
  },
};
