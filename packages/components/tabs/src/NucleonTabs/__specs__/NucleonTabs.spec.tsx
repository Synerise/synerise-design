import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';

import { renderWithProvider } from '@synerise/ds-core/testing';
import Icon, { SearchM } from '@synerise/ds-icon';

import { TabContainer } from '../../Tab/Tab.styles';
import Tabs from '../../Tabs';
import { TabsContainer } from '../../Tabs.styles';
import type { TabItem, TabsProps } from '../../Tabs.types';
import {
  MAPPING,
  toActiveValue,
  toNucleonAction,
  toNucleonItem,
} from '../NucleonTabs.map';

const staticClass = (component: object) => String(component).slice(1);

const TABS: TabItem[] = [
  { label: 'Overview' },
  { label: 'Settings', icon: <Icon component={<SearchM />} /> },
  { label: 'Disabled', disabled: true },
];

const renderNucleon = (props: Partial<TabsProps> = {}) =>
  renderWithProvider(
    <Tabs
      tabs={TABS}
      activeTab={0}
      handleTabClick={() => {}}
      {...props}
    />,
    undefined,
    { design: 'nucleon' },
  );

const tabButtons = () => screen.getAllByRole('tab');

describe('NucleonTabs.map', () => {
  it('keys tabs by index and reads activeTab as a value', () => {
    expect(toActiveValue(1, 3)).toBe('1');
    expect(toActiveValue(undefined, 3)).toBeNull();
    expect(toActiveValue(5, 3)).toBeNull();
  });

  it('maps a tab: glyph icon, disabled, tooltip, a number suffixel to count', () => {
    expect(
      toNucleonItem(
        {
          label: 'A',
          icon: <SearchM />,
          disabled: true,
          tooltip: 'Tip',
          suffixel: 4,
        },
        2,
      ),
    ).toEqual({
      value: '2',
      label: 'A',
      icon: SearchM,
      count: 4,
      tooltip: 'Tip',
      isDisabled: true,
    });
    expect(toNucleonItem({ label: 'B', suffixel: 'new' }, 0)).toEqual({
      value: '0',
      label: 'B',
      trailing: 'new',
    });
  });

  it('maps configuration to the action', () => {
    const action = vi.fn();
    expect(
      toNucleonAction({ label: 'Manage', action, disabled: true }),
    ).toEqual({ label: 'Manage', onSelect: action, isDisabled: true });
    expect(toNucleonAction(undefined)).toBeUndefined();
  });

  it('documents every prop', () => {
    expect(Object.keys(MAPPING)).toEqual(
      expect.arrayContaining([
        'tabs',
        'activeTab',
        'handleTabClick',
        'configuration',
        'block',
        'underscore',
        'topPadding',
      ]),
    );
  });
});

// No checkDesignContract: it checks that ref, className, style and data-testid reach the root, and
// legacy Tabs takes none of them. The DOM hooks this component does promise are checked below.
describe('Tabs under design="nucleon"', () => {
  it('renders Nucleon tabs, the active one selected', () => {
    const { container } = renderNucleon({ activeTab: 1 });
    expect(container.querySelector('[data-slot="tabs"]')).toBeInTheDocument();
    expect(tabButtons().map((tab) => tab.textContent)).toEqual([
      'Overview',
      'Settings',
      'Disabled',
    ]);
    expect(tabButtons()[1]).toHaveAttribute('aria-selected', 'true');
  });

  it('stays legacy under the default design', () => {
    const { container } = renderWithProvider(
      <Tabs tabs={TABS} activeTab={0} handleTabClick={() => {}} />,
    );
    expect(container.querySelector('[data-slot="tabs"]')).toBeNull();
  });

  it('calls handleTabClick with the index of the clicked tab', () => {
    const handleTabClick = vi.fn();
    renderNucleon({ handleTabClick });
    fireEvent.click(tabButtons()[1]);
    expect(handleTabClick).toHaveBeenCalledWith(1);
  });

  it('selects no tab when activeTab is unset', () => {
    renderNucleon({ activeTab: undefined as unknown as number });
    tabButtons().forEach((tab) =>
      expect(tab).toHaveAttribute('aria-selected', 'false'),
    );
  });

  it('disables a disabled tab', () => {
    renderNucleon();
    expect(tabButtons()[2]).toHaveAttribute('aria-disabled', 'true');
  });

  it('keeps the root class, the popup container and the TabsContainer class', () => {
    const { container } = renderNucleon();
    const root = container.querySelector('[data-slot="tabs"]');
    expect(root).toHaveClass('ds-tabs', staticClass(TabsContainer));
    expect(root).toHaveAttribute('data-popup-container');
  });

  it('puts the legacy test ids and classes on the tabs', async () => {
    const { container } = renderNucleon({ activeTab: 1 });
    const list = screen.getByRole('tablist');
    expect(list).toHaveAttribute('data-testid', 'tabs-container');
    const [first, second] = within(list).getAllByTestId('tab-container');
    expect(first).toHaveClass(staticClass(TabContainer), 'underscore');
    expect(first).not.toHaveClass('active');
    expect(second).toHaveClass('active');
    expect(within(second).getByTestId('ds-tabs-tab-label')).toHaveTextContent(
      'Settings',
    );
    expect(within(second).getByTestId('ds-tabs-tab-icon')).toBeInTheDocument();
    const helper = container.querySelector('[data-slot="tabs-measure"]');
    expect(helper).toHaveAttribute('data-testid', 'ds-tabs-hidden-helper');
    expect(helper).toHaveClass('ds-hidden-helper');
  });

  it('moves the active class when the active tab changes', async () => {
    const { rerender } = renderNucleon({ activeTab: 0 });
    rerender(
      <Tabs tabs={TABS} activeTab={1} handleTabClick={() => {}} />,
    );
    await waitFor(() => expect(tabButtons()[1]).toHaveClass('active'));
    expect(tabButtons()[0]).not.toHaveClass('active');
  });

  it('puts the configuration in the More menu', async () => {
    const action = vi.fn();
    renderNucleon({ configuration: { label: 'Manage tabs', action } });
    const trigger = await screen.findByTestId('tabs-dropdown-trigger');
    expect(trigger).toHaveAccessibleName('More tabs');
    await userEvent.click(trigger);
    await userEvent.click(await screen.findByText('Manage tabs'));
    expect(action).toHaveBeenCalledTimes(1);
  });

  it('spreads the tabs with block', () => {
    const { container } = renderNucleon({ block: true });
    expect(container.querySelector('[data-slot="tabs"]')).toHaveAttribute(
      'data-full',
    );
  });

  it('honours topPadding only when passed', () => {
    const { container, rerender } = renderNucleon();
    const root = () => container.querySelector('[data-slot="tabs"]');
    expect(root()).not.toHaveAttribute('style');
    rerender(
      <Tabs
        tabs={TABS}
        activeTab={0}
        handleTabClick={() => {}}
        topPadding={4}
      />,
    );
    expect(root()).toHaveStyle({ paddingTop: '4px' });
  });

  it('warns once when underscore is false and keeps no underscore class', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    renderNucleon({ underscore: false });
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('[nucleon-compat] ds-tabs underscore'),
    );
    expect(tabButtons()[0]).not.toHaveClass('underscore');
    warn.mockRestore();
  });

  it('renders nothing without tabs or configuration', () => {
    const { container } = renderNucleon({ tabs: [] });
    expect(container).toBeEmptyDOMElement();
  });

  it('shows a number suffixel as a count and other suffixels as given', () => {
    renderNucleon({
      tabs: [
        { label: 'Inbox', suffixel: 12 },
        { label: 'Drafts', suffixel: <span data-testid="dot">•</span> },
      ],
    });
    expect(tabButtons()[0]).toHaveTextContent('12');
    expect(within(tabButtons()[1]).getByTestId('dot')).toBeInTheDocument();
  });
});
