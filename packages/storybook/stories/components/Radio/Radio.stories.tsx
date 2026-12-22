import { Meta, StoryObj } from '@storybook/react-vite';
import React from 'react';

import Radio, {
  RadioChangeEvent,
  RadioGroupProps,
  RadioProps,
} from '@synerise/ds-radio';

import { BOOLEAN_CONTROL, fixedWrapper300 } from '../../utils';
import { NO_SNAPSHOT } from '../../utils/chromatic';

type StoryProps = RadioGroupProps & RadioProps;

export default {
  component: Radio,
  title: 'Components/Radio',
  // nucleon-adapted: the Nucleon interaction-test project runs these stories too.
  tags: ['autodocs', 'nucleon-adapted'],
  // Every story is a cell of the matrix story, which carries the snapshots.
  parameters: { ...NO_SNAPSHOT },
  decorators: [fixedWrapper300],
  render: ({ defaultValue, onChange, children, ...args }) => {
    const handleChange = (event: RadioChangeEvent) => {
      onChange?.(event);
    };
    return (
      <Radio.Group onChange={handleChange} defaultValue={defaultValue}>
        <Radio {...args} value="A" />
        <Radio {...args} value="B" />
      </Radio.Group>
    );
  },
  argTypes: {
    disabled: BOOLEAN_CONTROL,
  },
  args: {
    defaultValue: 'A',
    description: 'Description',
    label: 'Label',
  },
} as Meta<StoryProps>;

export const Default: StoryObj<StoryProps> = {};

export const Disabled: StoryObj<StoryProps> = {
  args: { disabled: true },
};

export const RadioButtons: StoryObj<StoryProps> = {
  render: ({
    fullWidth,
    big,
    defaultValue,
    buttonStyle,
    onChange,
    ...radioArgs
  }) => {
    const handleChange = (event: RadioChangeEvent) => {
      onChange?.(event);
    };
    return (
      <Radio.Group
        defaultValue={defaultValue}
        buttonStyle={buttonStyle}
        onChange={handleChange}
        fullWidth={fullWidth}
        big={big}
      >
        <Radio.Button {...radioArgs} value="a">
          A
        </Radio.Button>
        <Radio.Button {...radioArgs} value="b">
          B
        </Radio.Button>
        <Radio.Button {...radioArgs} value="c">
          C
        </Radio.Button>
        <Radio.Button {...radioArgs} value="d">
          D
        </Radio.Button>
      </Radio.Group>
    );
  },
  args: {
    defaultValue: 'a',
    buttonStyle: 'solid',
    fullWidth: false,
    big: true,
  },
};

/** Segmented groups: the sizes, a disabled group, options, and a big full-width group. */
export const RadioButtonVariants: StoryObj<StoryProps> = {
  render: () => (
    <div style={{ display: 'grid', gap: 16 }}>
      {(['small', 'middle', 'large'] as const).map((size) => (
        <Radio.Group key={size} size={size} defaultValue="a">
          <Radio.Button value="a">Day</Radio.Button>
          <Radio.Button value="b">Week</Radio.Button>
          <Radio.Button value="c">Month</Radio.Button>
        </Radio.Group>
      ))}
      <Radio.Group disabled defaultValue="a">
        <Radio.Button value="a">Day</Radio.Button>
        <Radio.Button value="b">Week</Radio.Button>
      </Radio.Group>
      <Radio.Group
        optionType="button"
        defaultValue="Day"
        options={['Day', { label: 'Week', value: 'Week', disabled: true }]}
      />
      <Radio.Group fullWidth big defaultValue="b">
        <Radio.Button value="a">Day</Radio.Button>
        <Radio.Button value="b">Week</Radio.Button>
      </Radio.Group>
    </div>
  ),
};

export const RadioWithLabelAndTooltip: StoryObj<StoryProps> = {
  render: ({ defaultValue, onChange, children, ...args }) => {
    const handleChange = (event: RadioChangeEvent) => {
      onChange?.(event);
    };
    return (
      <Radio.Group onChange={handleChange} defaultValue={defaultValue}>
        <Radio {...args} value="A" label="Label A" tooltip="Label A" />
        <Radio {...args} value="B" label="Label B" tooltip="Label B" />
      </Radio.Group>
    );
  },
  parameters: { controls: { exclude: ['label', 'tooltip'] } },
  args: {
    description: 'Description',
  },
};

export const RadioWithChildren: StoryObj<StoryProps> = {
  render: ({ defaultValue, onChange, children, ...args }) => {
    const handleChange = (event: RadioChangeEvent) => {
      onChange?.(event);
    };
    return (
      <Radio.Group onChange={handleChange} defaultValue={defaultValue}>
        <Radio {...args} value="A">
          {children}
        </Radio>
        <Radio {...args} value="B">
          {children}
        </Radio>
      </Radio.Group>
    );
  },
  args: {
    description: 'Description',
    label: undefined,
    children: 'Label',
  },
};

export const Standalone: StoryObj<StoryProps> = {
  render: ({ defaultValue, onChange, children, ...args }) => (
    <Radio {...args} value="A" checked />
  ),
  args: {
    description: 'Outside a group, controlled by checked',
  },
};

export const FullWidthGroup: StoryObj<StoryProps> = {
  render: ({ defaultValue, onChange, children, ...args }) => (
    <Radio.Group defaultValue={defaultValue} fullWidth>
      <Radio {...args} value="A" label="Label A" />
      <Radio {...args} value="B" label="Label B" />
    </Radio.Group>
  ),
  args: {
    description: undefined,
  },
};
