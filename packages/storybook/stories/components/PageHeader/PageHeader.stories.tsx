import type { Meta, StoryObj } from '@storybook/react-vite';
import React, { useState } from 'react';

import { ObjectAvatar } from '@synerise/ds-avatar';
import Button from '@synerise/ds-button';
import Dropdown from '@synerise/ds-dropdown';
import Icon, {
  AngleDownS,
  EditM,
  HelpM,
  ObjectEmailM,
  OptionHorizontalM,
} from '@synerise/ds-icon';
import ListItem, { ListWrapper } from '@synerise/ds-list-item';
import PageHeader from '@synerise/ds-page-header';
import Skeleton, { SkeletonAvatar } from '@synerise/ds-skeleton';
import Stepper from '@synerise/ds-stepper';
import Tabs from '@synerise/ds-tabs';
import { useOnClickOutside } from '@synerise/ds-utils';

import {
  BOOLEAN_CONTROL,
  CLASSNAME_ARG_CONTROL,
  headerWrapper,
  REACT_NODE_AS_STRING,
  reactNodeAsSelect,
} from '../../utils';
import { NO_SNAPSHOT, NUCLEON_MODE } from '../../utils/chromatic';
import { StepData, steps, tabs, tabsSkeleton } from './PageHeader.data';

export default {
  title: 'Components/PageHeader',
  tags: ['autodocs', 'nucleon-adapted'],
  component: PageHeader,
  decorators: [headerWrapper],
  argTypes: {
    className: CLASSNAME_ARG_CONTROL,
    title: REACT_NODE_AS_STRING,
    description: REACT_NODE_AS_STRING,
    onClose: BOOLEAN_CONTROL,
    onGoBack: BOOLEAN_CONTROL,
    isolated: BOOLEAN_CONTROL,
    tooltip: {
      trigger: {
        ...reactNodeAsSelect(['hover', 'click'], {
          hover: 'hover',
          click: 'click',
        }),
      },
      title: REACT_NODE_AS_STRING,
    },
    tooltipIcon: REACT_NODE_AS_STRING,
    bar: {
      ...reactNodeAsSelect(['Button', 'None', 'Skeleton'], {
        Button: (
          <>
            <Button type="tertiary">Function</Button>
          </>
        ),
        None: undefined,
        Skeleton: (
          <div style={{ width: '150px' }}>
            <Skeleton numberOfSkeletons={1} />
          </div>
        ),
      }),
    },
  },
} as Meta<typeof PageHeader>;

type Story = StoryObj<typeof PageHeader>;

export const Default: Story = {
  args: {
    title: 'Default Main page header',
    onClose: false,
    onGoBack: false,
  },
  parameters: { ...NO_SNAPSHOT },
};

export const withTooltip: Story = {
  ...Default,
  args: {
    ...Default.args,
    title: 'Default Main page header',
    tooltip: {
      trigger: 'hover',
      title: 'Tooltip title',
    },
    tooltipIcon: <HelpM />,
  },
  parameters: { ...NO_SNAPSHOT },
};

export const withDescription: Story = {
  ...Default,
  args: {
    ...Default.args,
    title: 'Default Main page header',
    description: 'Description',
  },
  parameters: { ...NO_SNAPSHOT },
};

export const withButton: Story = {
  ...Default,
  args: {
    ...Default.args,
    title: 'Default Main page header',
    bar: 'Button',
  },
  parameters: { ...NO_SNAPSHOT },
};

export const isolated: Story = {
  ...Default,
  args: {
    ...Default.args,
    title: 'Default Main page header',
    isolated: true,
  },
  parameters: { ...NO_SNAPSHOT },
};

export const withBack: Story = {
  args: {
    title: 'Default Main page header',
    onClose: false,
    onGoBack: true,
  },
  parameters: { ...NO_SNAPSHOT },
};

export const withClose: Story = {
  args: {
    title: 'Default Main page header',
    onClose: true,
    onGoBack: false,
  },
  parameters: { ...NO_SNAPSHOT },
};

export const withDropdown: Story = {
  render: () => {
    const [value, setValue] = React.useState('');
    const [selectedSpace, setSelectedSpace] = React.useState('CRM');
    const [dropdownVisible, setDropdownVisible] = React.useState(false);
    const [isFocused, setFocused] = React.useState(false);
    const ref = React.useRef<HTMLDivElement>(null);
    useOnClickOutside(ref, () => {
      setDropdownVisible(false);
    });

    const menuData = [
      {
        text: 'CRM',
        onClick: () => {
          setSelectedSpace('CRM');
          setDropdownVisible(false);
        },
        checked: selectedSpace === 'CRM',
      },
      {
        text: 'Campaign',
        onClick: () => {
          setSelectedSpace('Campaign');
          setDropdownVisible(false);
        },
        checked: selectedSpace === 'Campaign',
      },
      {
        text: 'Automation',
        onClick: () => {
          setSelectedSpace('Automation');
          setDropdownVisible(false);
        },
        checked: selectedSpace === 'Automation',
      },
    ];
    return (
      <PageHeader
        onGoBack={true}
        bar={
          <>
            <Button type="tertiary">Function</Button>
          </>
        }
        inlineEdit={{
          name: 'name-of-input',
          value: value,
          maxLength: 60,
          handleOnChange: (event) => {
            setValue(event.target.value);
          },
          placeholder: 'Example text',
          size: 'normal',
          customIcon: <EditM />,
        }}
        more={
          <Dropdown
            overlay={
              <div ref={ref}>
                <ListWrapper>
                  {menuData.map((item, index) => (
                    <ListItem key={index} {...item} />
                  ))}
                </ListWrapper>
              </div>
            }
            open={dropdownVisible}
          >
            <Dropdown.TextTrigger
              size={2}
              expanded={dropdownVisible}
              inactiveColor="blue-600"
              value={selectedSpace}
              onFocus={() => setFocused(isFocused)}
              onClick={() => setDropdownVisible(true)}
            />
          </Dropdown>
        }
        avatar={
          <ObjectAvatar
            iconComponent={<Icon component={<ObjectEmailM />} />}
            badgeStatus="active"
          />
        }
        tabs={
          <Tabs
            tabs={tabs}
            activeTab={0}
            handleTabClick={(index: number) => {}}
            configuration={{
              label: 'Manage dashboards',
            }}
          />
        }
        rightSide={
          <>
            <Button>Duplicate</Button>
            <Button mode={'split'} type={'primary'}>
              Edit
              <Icon
                component={<AngleDownS />}
                color={'var(--ds-color-icon-base-onsolid)'}
              />
            </Button>
          </>
        }
      />
    );
  },
  args: {},
};

export const withStepper: Story = {
  render: ({ activeIndex, ...args }) => {
    const [activeStep, setActiveStep] = useState(activeIndex);
    const handleStepClick = (index) => setActiveStep(index);
    const [value, setValue] = React.useState('');

    return (
      <PageHeader
        avatar={
          <ObjectAvatar
            iconComponent={<Icon component={<ObjectEmailM />} />}
            badgeStatus="active"
          />
        }
        inlineEdit={{
          name: 'name-of-input',
          value: value,
          maxLength: 60,
          handleOnChange: (event) => {
            setValue(event.target.value);
          },
          placeholder: 'Example text',
          size: 'normal',
        }}
        rightSide={
          <>
            <Stepper {...args}>
              {steps.map((step: StepData, index: number) => (
                <Stepper.Step
                  key={step.stepNumber}
                  {...step}
                  onClick={() => handleStepClick(index)}
                  active={index === activeStep}
                  done={index < activeStep}
                />
              ))}
            </Stepper>
            <Button>Cancel</Button>
            <Button type={'primary'}>Save</Button>
            <Button type="ghost" mode="single-icon">
              <Icon component={<OptionHorizontalM />} />
            </Button>
          </>
        }
      />
    );
  },
  args: {},
};

export const withSkeleton: Story = {
  render: () => (
    <PageHeader
      bar={
        <div style={{ width: '150px' }}>
          <Skeleton numberOfSkeletons={1} />
        </div>
      }
      more={
        <div style={{ width: '150px' }}>
          <Skeleton numberOfSkeletons={1} />
        </div>
      }
      avatar={<SkeletonAvatar size="M" shape={true} />}
      tabs={<Tabs tabs={tabsSkeleton} />}
      rightSide={
        <>
          <div style={{ width: '150px' }}>
            <Skeleton numberOfSkeletons={1} />
          </div>
          <div style={{ width: '66px' }}>
            <Skeleton numberOfSkeletons={1} width="M" />
          </div>
        </>
      }
    />
  ),
  args: {},
};

const noop = () => {};

const MATRIX_ROWS = [
  { name: 'Title', props: { title: 'Campaigns' } },
  {
    name: 'Back, avatar, description, actions, close',
    props: {
      title: 'Spring newsletter',
      description: 'Last edited 2 days ago',
      onGoBack: noop,
      onClose: noop,
      avatar: (
        <ObjectAvatar iconComponent={<Icon component={<ObjectEmailM />} />} />
      ),
      rightSide: <Button type="primary">Save</Button>,
    },
  },
  {
    name: 'Inline edit, more, help',
    props: {
      onGoBack: noop,
      avatar: (
        <ObjectAvatar iconComponent={<Icon component={<ObjectEmailM />} />} />
      ),
      inlineEdit: {
        value: 'Spring newsletter',
        size: 'normal' as const,
        handleOnChange: noop,
      },
      more: <Button type="ghost">Draft</Button>,
      tooltip: { title: 'Help' },
      tooltipIcon: <HelpM />,
      rightSide: <Button type="secondary">Preview</Button>,
    },
  },
  {
    name: 'Tabs and bar',
    props: {
      title: 'Reports',
      tabs: <Tabs tabs={tabs} activeTab={0} handleTabClick={noop} />,
      bar: <Button type="tertiary">Function</Button>,
    },
  },
];

/** Every slot in one snapshot, in both designs. */
export const PageHeaderMatrix: Story = {
  render: () => (
    <div
      style={{ display: 'grid', gap: 24, width: '100%', alignSelf: 'start' }}
    >
      {MATRIX_ROWS.map(({ name, props }) => (
        <div key={name}>
          <div style={{ marginBottom: 4 }}>{name}</div>
          <PageHeader {...props} />
        </div>
      ))}
    </div>
  ),
  parameters: { ...NUCLEON_MODE },
};
