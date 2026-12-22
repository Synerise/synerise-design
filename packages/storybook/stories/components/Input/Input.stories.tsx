import { Meta, StoryObj } from '@storybook/react-vite';
import React, { ChangeEvent, ReactNode, useEffect, useState } from 'react';

import Icon, { FileM, SearchM } from '@synerise/ds-icon';
import type { InputProps } from '@synerise/ds-input';
import { Input } from '@synerise/ds-input';
import Modal from '@synerise/ds-modal';

import {
  BOOLEAN_CONTROL,
  CLASSNAME_ARG_CONTROL,
  centeredPaddedWrapper,
  controlFromOptionsArray,
  fixedWrapper300,
  NUMBER_CONTROL,
  PREFIXCLS_ARG_CONTROL,
  REACT_NODE_AS_STRING,
  STRING_CONTROL,
} from '../../utils';
import { NO_SNAPSHOT } from '../../utils/chromatic';
import { addonType, renderAddonComponent } from './Input.utils';

const defaultRender = (args: InputProps) => {
  const [value, setValue] = useState(args.value);
  useEffect(() => setValue(args.value), [args.value]);

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    setValue(event.target.value);
  };

  return <Input {...args} value={value} onChange={onChange} />;
};

export default {
  title: 'Components/InputElements/Input',
  component: Input,
  // nucleon-adapted: the Nucleon interaction-test project runs these stories too.
  tags: ['autodocs', 'nucleon-adapted'],
  parameters: {
    layout: 'centered',
    controls: {
      exclude: [
        'suffix',
        'addonAfter',
        'addonBefore',
        'prefix',
        'autoComplete',
        'htmlSize',
        'status',
        'showCount',
      ],
    },
  },
  decorators: [fixedWrapper300, centeredPaddedWrapper],
  render: defaultRender,
  argTypes: {
    disabled: BOOLEAN_CONTROL,
    counterLimit: NUMBER_CONTROL,
    error: BOOLEAN_CONTROL,
    expandable: BOOLEAN_CONTROL,
    resetMargin: BOOLEAN_CONTROL,
    prefixCls: PREFIXCLS_ARG_CONTROL,
    readOnly: BOOLEAN_CONTROL,
    allowClear: BOOLEAN_CONTROL,
    className: CLASSNAME_ARG_CONTROL,
    description: REACT_NODE_AS_STRING,
    label: REACT_NODE_AS_STRING,
    prefixel: REACT_NODE_AS_STRING,
    suffixel: REACT_NODE_AS_STRING,
    tooltip: REACT_NODE_AS_STRING,
    expandableTooltip: REACT_NODE_AS_STRING,
    icon2Tooltip: REACT_NODE_AS_STRING,
    icon1Tooltip: REACT_NODE_AS_STRING,
    type: STRING_CONTROL,
    icon1: { control: false },
    tooltipConfig: { control: false },
    icon2: { control: false },
    errorText: REACT_NODE_AS_STRING,
    autoResize: {
      control: 'select',
      options: ['false', 'min & max width', 'stretch to fit'],
      mapping: {
        false: false,
        'min & max width': { minWidth: '150px', maxWidth: '300px' },
        'stretch to fit': { minWidth: '150px', stretchToFit: true },
      },
    },
  },
} as Meta<InputProps>;

type Story = StoryObj<InputProps>;

export const Default: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    value: 'Sample text',
  },
};

export const Placeholder: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    placeholder: 'Placeholder text',
  },
};

export const Readonly: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    ...Default.args,
    readOnly: true,
  },
};

export const Disabled: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    ...Default.args,
    disabled: true,
  },
};

export const WithLabelAndDescription: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    label: 'Input Label',
    description: 'Lorem ipsum dolor sit amet, consectetur adipiscing elit.',
    tooltip: 'Label Tooltip',
  },
};

export const WithCounter: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    ...WithLabelAndDescription.args,
    value: 'Sample text',
    counterLimit: 100,
  },
};

export const WithCustomCounter: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    ...WithLabelAndDescription.args,
    value: 'Sample text',
    renderCustomCounter: (count?: number) =>
      count !== undefined && <>{count} characters billed as 1 SMS</>,
  },
};

export const WithError: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    ...Default.args,
    error: true,
  },
};
export const WithErrorMessage: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    ...WithLabelAndDescription.args,
    errorText: 'An error occurred',
  },
};

export const WithIcon: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    ...WithLabelAndDescription.args,
    icon1: <Icon component={<FileM />} />,
  },
};

export const WithTwoIcons: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    ...WithLabelAndDescription.args,
    icon1: <Icon component={<FileM />} />,
    icon2: <Icon component={<SearchM />} />,
    icon1Tooltip: <>Laptop icon</>,
    icon2Tooltip: <>Search icon</>,
  },
};

export const Autoresize: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    ...Default.args,
    autoResize: {
      minWidth: '100px',
      maxWidth: '300px',
    },
  },
};

export const AutoresizeWithinParent: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    ...Default.args,
    autoResize: {
      minWidth: '100px',
      stretchToFit: true,
    },
  },
};

export const AutoresizeInModal: Story = {
  render: (args, storyContext) => {
    const [open, setOpen] = useState(false);
    const RenderedInput = defaultRender(args);

    return storyContext.viewMode === 'story' ? (
      <Modal
        size="small"
        open={true}
        title={'Title'}
        bodyStyle={{ padding: '20px 100px' }}
        onCancel={() => setOpen(!open)}
        onOk={() => setOpen(open)}
      >
        {RenderedInput}
      </Modal>
    ) : (
      <></>
    );
  },
  args: {
    ...WithLabelAndDescription.args,
    autoResize: {
      minWidth: '100px',
      stretchToFit: true,
    },
  },
};

export const WithPrefixAndSuffix: StoryObj<
  InputProps & {
    prefixType?: string;
    prefixLabel?: string;
    suffixType?: string;
    suffixLabel?: string;
  }
> = {
  parameters: { ...NO_SNAPSHOT },
  render: (args) => {
    const { prefixLabel, prefixType, suffixType, suffixLabel, ...rest } = args;

    return defaultRender({
      ...rest,
      prefixel: renderAddonComponent(prefixType, prefixLabel),
      suffixel: renderAddonComponent(suffixType, suffixLabel),
    });
  },
  argTypes: {
    prefixType: controlFromOptionsArray('select', Object.values(addonType)),
    suffixType: controlFromOptionsArray('select', Object.values(addonType)),
  },
  args: {
    ...WithLabelAndDescription.args,
    prefixType: addonType.label,
    suffixType: addonType.label,
    prefixLabel: 'prefix',
    suffixLabel: 'suffix',
  },
};

export const LargeSize: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    ...Default.args,
    size: 'large',
  },
};

export const SmallSize: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    ...Default.args,
    size: 'small',
  },
};

export const WithClear: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    ...Default.args,
    allowClear: true,
    value: 'Clear me',
  },
};

export const Expandable: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    ...Default.args,
    expandable: true,
    expandableTooltip: 'Expand',
    value:
      'A value long enough to overflow the input, so the expand icon shows at its end',
  },
};
