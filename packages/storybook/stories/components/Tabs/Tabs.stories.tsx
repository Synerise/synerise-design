import { Meta, StoryObj } from '@storybook/react-vite';
import React, { ReactNode } from 'react';
import { action } from 'storybook/actions';
import { useArgs } from 'storybook/preview-api';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';

import Badge from '@synerise/ds-badge';
import {
  BooleanM,
  CalendarM,
  HashM,
  ListM,
  SearchM,
  TextM,
} from '@synerise/ds-icon';
import type { TabsConfiguration, TabsProps } from '@synerise/ds-tabs';
import Tabs from '@synerise/ds-tabs';

import { BOOLEAN_CONTROL, fixedWrapper300, fixedWrapper588 } from '../../utils';
import { NO_SNAPSHOT } from '../../utils/chromatic';

type Story = StoryObj<TabsProps>;

const labelsAndIcons = [
  {
    icon: <SearchM />,
    label: <span>Tab first</span>,
  },
  {
    icon: <SearchM />,
    label: <span>Tab second</span>,
  },
  {
    icon: <SearchM />,
    label: 'Tab third',
  },
];

const icons = [
  {
    icon: <CalendarM />,
    tooltip: 'Date',
  },
  {
    icon: <TextM />,
    tooltip: 'Text',
  },
  {
    icon: <HashM />,
    tooltip: 'Number',
  },
  {
    icon: <BooleanM />,
    tooltip: 'Boolean',
  },
  {
    icon: <ListM />,
    tooltip: 'Array',
  },
];

const defaultLabels = ['Tab first', 'Tab second', 'Tab third', 'Tab fourth'];
const tabsConfiguration: TabsConfiguration = {
  label: 'Manage tabs',
  action: action('configuration action'),
  disabled: false,
};
const counterBadge = (
  <Badge
    count={1}
    overflowCount={99}
    style={{
      backgroundColor: 'transparent',
      color: 'var(--ds-color-text-neutral-default)',
      alignItems: 'center',
      marginRight: String(1).length > 1 ? '-1px' : '-3px',
    }}
  />
);

const getTabsFromLabels = (
  labels: string[],
  icon?: ReactNode,
  disabled?: boolean,
  suffixel?: ReactNode,
) => {
  return labels.map((label) => ({
    label,
    icon,
    disabled,
    suffixel,
  }));
};

export default {
  component: Tabs,
  title: 'Components/Tabs',
  // nucleon-adapted: the Nucleon interaction-test project runs these stories too.
  tags: ['autodocs', 'nucleon-adapted'],
  decorators: [fixedWrapper588],
  render: (args) => {
    const [{ activeTab }, updateArgs] = useArgs();
    const handleTabClick = (tabIndex: number) => {
      updateArgs({
        activeTab: tabIndex,
      });
      args.handleTabClick?.(tabIndex);
    };

    return (
      <Tabs {...args} activeTab={activeTab} handleTabClick={handleTabClick} />
    );
  },
  args: {
    tabs: getTabsFromLabels(defaultLabels),
    activeTab: 0,
    handleTabClick: fn(),
  },
  argTypes: {
    handleTabClick: {
      action: 'handleTabClick',
    },
    underscore: BOOLEAN_CONTROL,
    block: BOOLEAN_CONTROL,
    topPadding: { control: { type: 'number' } },
  },
} as Meta<TabsProps>;

export const Simple: Story = {
  parameters: { ...NO_SNAPSHOT },
};

export const WithoutUnderscore: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    underscore: false,
  },
};

export const BlockLayout: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    block: true,
  },
};
export const NoActiveTab: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    activeTab: undefined,
  },
};

export const DisabledTabs: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    tabs: getTabsFromLabels(defaultLabels, undefined, true, counterBadge),
  },
};

export const WithCounterSuffix: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    tabs: getTabsFromLabels(defaultLabels, undefined, false, counterBadge),
  },
};

export const WithHiddenTabs: Story = {
  parameters: { ...NO_SNAPSHOT },
  decorators: [fixedWrapper300],
  args: {
    tabs: getTabsFromLabels(defaultLabels, undefined, false, counterBadge),
  },
};

/** Behaviour only: WithHiddenTabs shows the overflowed state. */
export const WithHiddenTabsOverflow: Story = {
  ...WithHiddenTabs,
  parameters: { ...NO_SNAPSHOT },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    // The measuring copy of the strip carries the same test id in both designs: leave it out.
    const shownTabs = () =>
      canvas
        .queryAllByTestId('tab-container')
        .filter((tab) => !tab.closest('[data-testid="ds-tabs-hidden-helper"]'));
    await waitFor(() => {
      expect(canvas.getByTestId('tabs-dropdown-trigger')).toBeVisible();
      expect(shownTabs().length).toBeGreaterThan(0);
      expect(shownTabs().length).toBeLessThan(args.tabs.length);
    });
  },
};

export const WithIcons: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    tabs: icons,
    block: true,
  },
};

export const WithIconsAndTooltip: Story = {
  args: {
    tabs: icons,
    block: true,
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    await waitFor(async () =>
      expect(await canvas.findAllByTestId('ds-tabs-tab-icon')).toHaveLength(
        args.tabs.length,
      ),
    );
    const buttons = await canvas.findAllByTestId('ds-tabs-tab-icon');
    await userEvent.hover(buttons[0]);
    // A tooltip may portal out of the canvas, so look for it in the whole document.
    const page = within(canvasElement.ownerDocument.body);
    await waitFor(async () =>
      expect(await page.findByText(args.tabs[0].tooltip)).toBeVisible(),
    );
  },
};
export const WithIconsAndLabels: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    tabs: labelsAndIcons,
    block: true,
  },
};

export const EmptyTabsWithConfiguration: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    tabs: [],
    configuration: tabsConfiguration,
  },
};

export const TabsWithConfiguration: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    tabs: getTabsFromLabels(defaultLabels, undefined, false, counterBadge),
    configuration: tabsConfiguration,
  },
};

export const TabsWithConfigurationDisabled: Story = {
  parameters: { ...NO_SNAPSHOT },
  args: {
    tabs: getTabsFromLabels(defaultLabels, undefined, false, counterBadge),
    configuration: {
      ...tabsConfiguration,
      disabled: true,
    },
  },
};
