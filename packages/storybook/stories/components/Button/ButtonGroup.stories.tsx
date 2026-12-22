import type { Meta, StoryObj } from '@storybook/react-vite';
import React, { useState } from 'react';

import Button, { ButtonToggle } from '@synerise/ds-button';
import ButtonGroup, { ButtonDivider } from '@synerise/ds-button-group';
import { theme } from '@synerise/ds-core';
import Dropdown from '@synerise/ds-dropdown';
import Icon, { AngleDownS, DragHandleM } from '@synerise/ds-icon';

import {
  BOOLEAN_CONTROL,
  CLASSNAME_ARG_CONTROL,
  controlFromOptionsArray,
  fixedWrapper588,
  PREFIXCLS_ARG_CONTROL,
  STRING_CONTROL,
  STYLE_ARG_CONTROL,
} from '../../utils';
import { NO_SNAPSHOT, NUCLEON_MODE } from '../../utils/chromatic';
import { BUTTON_TYPES, ButtonTypeWrapper } from './Button.constants';
import { IconLeft, IconSolo, Simple } from './Button.stories';

const meta: Meta<typeof ButtonGroup> = {
  title: 'Components/Button/ButtonGroup',
  component: ButtonGroup,
  tags: ['nucleon-adapted'],
  decorators: [fixedWrapper588],
  parameters: {
    tags: ['autodocs'],
    controls: {
      exclude: ['disabled', 'error'],
    },
  },
  argTypes: {
    splitMode: BOOLEAN_CONTROL,
    fullWidth: BOOLEAN_CONTROL,
    description: STRING_CONTROL,
    title: STRING_CONTROL,
    style: STYLE_ARG_CONTROL,
    className: CLASSNAME_ARG_CONTROL,
    prefixCls: PREFIXCLS_ARG_CONTROL,
    compact: BOOLEAN_CONTROL,
    buttonsPosition: {
      ...controlFromOptionsArray('inline-radio', [
        undefined,
        'left',
        'center',
        'right',
      ]),
    },
  },
};

export default meta;

export const SplitButton: StoryObj<typeof ButtonGroup> = {
  parameters: {
    ...NO_SNAPSHOT,
    docs: {
      source: {
        code: `<ButtonGroup splitMode buttonsPosition="center">
  <Button type="primary">Label</Button>
  <Button type="primary" mode="single-icon">
    <Icon component={<AngleDownS />} />
  </Button>
</ButtonGroup>`,
      },
    },
  },
  render: (args) => (
    <ButtonGroup {...args}>
      <Button {...Simple.args} />
      <Button {...IconSolo.args} />
    </ButtonGroup>
  ),
  args: {
    splitMode: true,
    title: '',
    description: '',
    fullWidth: false,
    buttonsPosition: 'center',
    disabled: false,
    error: false,
  },
};

export const DisabledButtonsWithTooltip: StoryObj<typeof ButtonGroup> = {
  parameters: {
    ...NO_SNAPSHOT,
    docs: {
      source: {
        code: `<ButtonGroup splitMode buttonsPosition="center">
  <Button type="primary" disabled tooltipProps={{ title: 'Tooltip 1 title' }}>
    Label
  </Button>
  <Button type="primary" mode="single-icon" disabled tooltipProps={{ title: 'Tooltip 2 title' }}>
    <Icon component={<AngleDownS />} />
  </Button>
</ButtonGroup>`,
      },
    },
  },
  render: (args) => (
    <ButtonGroup {...args}>
      <Button
        {...Simple.args}
        disabled
        tooltipProps={{ title: 'Tooltip 1 title' }}
      />
      <Button
        {...IconSolo.args}
        disabled
        tooltipProps={{ title: 'Tooltip 2 title' }}
      />
    </ButtonGroup>
  ),
  args: {
    splitMode: true,
    title: '',
    description: '',
    fullWidth: false,
    buttonsPosition: 'center',
    disabled: false,
    error: false,
  },
};

export const GroupButtons: StoryObj<typeof ButtonGroup> = {
  render: (args) => (
    <>
      {BUTTON_TYPES.map((type) => (
        <ButtonTypeWrapper type={type}>
          <ButtonGroup {...args} title={`Type: ${type}`}>
            <Button mode="single-icon" {...Simple.args} type={type}>
              <Icon component={<DragHandleM />} />
            </Button>
            <Button mode="icon-label" {...Simple.args} type={type}>
              <Icon component={<DragHandleM />} />
              Button
            </Button>
            <Button mode="two-icons" {...Simple.args} type={type}>
              <Icon component={<DragHandleM />} />
              Button
              <Icon component={<AngleDownS />} />
            </Button>
            <Button mode="label-icon" {...Simple.args} type={type}>
              Button
              <Icon component={<DragHandleM />} />
            </Button>
            <Button {...Simple.args} type={type} loading>
              Button
              <Icon component={<DragHandleM />} />
            </Button>
            <Button {...Simple.args} type={type} disabled>
              Button
            </Button>
          </ButtonGroup>
        </ButtonTypeWrapper>
      ))}
    </>
  ),
  parameters: {
    docs: {
      source: {
        code: `<ButtonGroup splitMode title="Title" description="Description" buttonsPosition="center">
  <Button mode="single-icon" type="primary">
    <Icon component={<DragHandleM />} />
  </Button>
  <Button mode="icon-label" type="primary">
    <Icon component={<DragHandleM />} />
    Button
  </Button>
  <Button mode="two-icons" type="primary">
    <Icon component={<DragHandleM />} />
    Button
    <Icon component={<AngleDownS />} />
  </Button>
  <Button mode="label-icon" type="primary">
    Button
    <Icon component={<DragHandleM />} />
  </Button>
</ButtonGroup>`,
      },
    },
    backgrounds: { default: 'dark' },
  },
  args: {
    splitMode: true,
    title: 'Title',
    description: 'Description',
    fullWidth: false,
    buttonsPosition: 'center',
    disabled: false,
    error: false,
  },
};

export const OptionButtons: StoryObj<typeof ButtonGroup> = {
  parameters: {
    docs: {
      source: {
        code: `<ButtonGroup size="small" buttonsPosition="center">
  <Button type="primary" onClick={() => {}}>Button</Button>
  <Button type="secondary" onClick={() => {}}>Button</Button>
</ButtonGroup>`,
      },
    },
  },
  render: (args) => {
    const [selectedKey, setSelectedKey] = useState('');
    return (
      <ButtonGroup {...args}>
        <Button
          {...Simple.args}
          type={selectedKey === '1' ? 'primary' : 'secondary'}
          onClick={() => setSelectedKey('1')}
        >
          Button
        </Button>
        <Button
          {...Simple.args}
          type={selectedKey === '2' ? 'primary' : 'secondary'}
          onClick={() => setSelectedKey('2')}
        >
          Button
        </Button>
      </ButtonGroup>
    );
  },
  args: {
    size: 'small',
    fullWidth: false,
    buttonsPosition: 'center',
  },
};

export const ButtonsWithDivider: StoryObj<typeof ButtonGroup> = {
  parameters: {
    ...NO_SNAPSHOT,
    docs: {
      source: {
        code: `<ButtonGroup size="small" buttonsPosition="center" compact={false}>
  <Button type="secondary" onClick={() => {}}>Button</Button>
  <ButtonDivider />
  <Button type="secondary" onClick={() => {}}>Button</Button>
  <ButtonDivider />
  <Button type="secondary" onClick={() => {}}>Button</Button>
</ButtonGroup>`,
      },
    },
  },
  render: (args) => {
    const [selectedKey, setSelectedKey] = useState('');
    return (
      <ButtonGroup {...args}>
        <Button
          {...Simple.args}
          type={selectedKey === '1' ? 'primary' : 'secondary'}
          onClick={() => setSelectedKey('1')}
        >
          Button
        </Button>
        <ButtonDivider />
        <Button
          {...Simple.args}
          type={selectedKey === '2' ? 'primary' : 'secondary'}
          onClick={() => setSelectedKey('2')}
        >
          Button
        </Button>
        <ButtonDivider />
        <Button
          {...Simple.args}
          type={selectedKey === '1' ? 'primary' : 'secondary'}
          onClick={() => setSelectedKey('1')}
        >
          Button
        </Button>
      </ButtonGroup>
    );
  },
  args: {
    size: 'small',
    fullWidth: false,
    buttonsPosition: 'center',
    compact: false,
  },
};

export const MoreButtonsWithDivider: StoryObj<typeof ButtonGroup> = {
  parameters: {
    docs: {
      source: {
        code: `<ButtonGroup size="small" buttonsPosition="center" compact={false}>
  <Button type="secondary" onClick={() => {}}>Button</Button>
  <ButtonDivider />
  <Button type="secondary" onClick={() => {}}>Button</Button>
  <Button type="custom-color" color="green" mode="icon-label">
    <Icon component={<AngleDownS />} />
    Label
  </Button>
</ButtonGroup>`,
      },
    },
  },
  render: (args) => {
    const [selectedKey, setSelectedKey] = useState('');
    return (
      <ButtonGroup {...args}>
        <Button
          {...Simple.args}
          type={selectedKey === '1' ? 'primary' : 'secondary'}
          onClick={() => setSelectedKey('1')}
        >
          Button
        </Button>
        <ButtonDivider />
        <Button
          {...Simple.args}
          type={selectedKey === '2' ? 'primary' : 'secondary'}
          onClick={() => setSelectedKey('2')}
        >
          Button
        </Button>
        <Button
          {...IconLeft.args}
          type={'custom-color'}
          color={'green'}
          onClick={() => setSelectedKey('3')}
        >
          <Icon component={<AngleDownS />} />
          Label
        </Button>
      </ButtonGroup>
    );
  },
  args: {
    size: 'small',
    fullWidth: false,
    buttonsPosition: 'center',
    compact: false,
  },
};

export const DropdownTriggers: StoryObj<typeof ButtonGroup> = {
  parameters: {
    ...NO_SNAPSHOT,
    docs: {
      source: {
        code: `<ButtonGroup compact buttonsPosition="center">
  <Dropdown overlay={<div>Menu</div>}>
    <Button type="secondary">Dropdown trigger</Button>
  </Dropdown>
  <Button type="secondary">Plain button</Button>
  <Dropdown overlay={<div>Menu</div>}>
    <Button type="secondary" mode="single-icon">
      <Icon component={<AngleDownS />} />
    </Button>
  </Dropdown>
</ButtonGroup>`,
      },
    },
  },
  render: (args) => {
    const overlay = <div style={{ padding: 8 }}>Menu</div>;
    return (
      <ButtonGroup {...args}>
        <Dropdown overlay={overlay}>
          <Button type="secondary">Dropdown trigger</Button>
        </Dropdown>
        <Button type="secondary">Plain button</Button>
        <Dropdown overlay={overlay}>
          <Button type="secondary" mode="single-icon">
            <Icon component={<AngleDownS />} />
          </Button>
        </Dropdown>
      </ButtonGroup>
    );
  },
  args: {
    compact: true,
    title: '',
    description: '',
    fullWidth: false,
    buttonsPosition: 'center',
  },
};

const ToggleRow = ({ type }: { type: 'solid' | 'ghost' }) => {
  const [selected, setSelected] = useState('Day');
  return (
    <ButtonGroup>
      {['Day', 'Week', 'Month'].map((label) => (
        <ButtonToggle
          key={label}
          type={type}
          activated={selected === label}
          onClick={() => setSelected(label)}
        >
          {label}
        </ButtonToggle>
      ))}
    </ButtonGroup>
  );
};

const MATRIX_ROWS: Record<string, React.ReactNode> = {
  'actions, centre (default)': (
    <ButtonGroup>
      <Button>Cancel</Button>
      <Button type="primary">Save</Button>
    </ButtonGroup>
  ),
  'actions, left, small': (
    <ButtonGroup buttonsPosition="left" size="small">
      <Button>Cancel</Button>
      <Button type="primary">Save</Button>
    </ButtonGroup>
  ),
  'actions, right, large': (
    <ButtonGroup buttonsPosition="right" size="large">
      <Button>Cancel</Button>
      <Button type="primary">Save</Button>
    </ButtonGroup>
  ),
  'actions, full width': (
    <ButtonGroup fullWidth>
      <Button>Cancel</Button>
      <Button type="primary">Save</Button>
    </ButtonGroup>
  ),
  'title and description': (
    <ButtonGroup title="Title" description="Description" buttonsPosition="left">
      <Button>Cancel</Button>
      <Button type="primary">Save</Button>
    </ButtonGroup>
  ),
  'with divider': (
    <ButtonGroup compact={false}>
      <Button mode="single-icon">
        <Icon component={<DragHandleM />} />
      </Button>
      <ButtonDivider />
      <Button mode="single-icon">
        <Icon component={<AngleDownS />} />
      </Button>
    </ButtonGroup>
  ),
  'solid toggles': <ToggleRow type="solid" />,
  'ghost toggles': <ToggleRow type="ghost" />,
};

/** Every ButtonGroup layout, in both designs. */
export const ButtonGroupMatrix: StoryObj<typeof ButtonGroup> = {
  parameters: { ...NUCLEON_MODE },
  render: () => (
    <div style={{ display: 'grid', gap: 24 }}>
      {Object.entries(MATRIX_ROWS).map(([title, row]) => (
        <div key={title} style={{ display: 'grid', gap: 8 }}>
          <span>{title}</span>
          {row}
        </div>
      ))}
    </div>
  ),
};
