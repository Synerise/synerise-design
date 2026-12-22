import { act, fireEvent, screen, within } from '@testing-library/react';
import React, { forwardRef, type ReactNode } from 'react';

import { useDesign } from '@synerise/ds-core';
import {
  checkDesignContract,
  renderWithProvider,
} from '@synerise/ds-core/testing';
import ListItem, { type ListItemProps } from '@synerise/ds-list-item';

import Dropdown, { DropdownMenu } from '../../index';
import {
  closingItemSelector,
  toCopyConfig,
  dropdownFallbackReason,
  MAPPING,
  menuFallbackReason,
  testIds,
  toItemData,
  toMenuEntries,
  toWidth,
} from '../NucleonDropdown.map';

const copyMock = vi.hoisted(() => vi.fn());
vi.mock('copy-to-clipboard', () => ({ default: copyMock }));

// jsdom has no PointerEvent; Base UI dispatches some presses as one.
beforeAll(() => {
  if (!('PointerEvent' in window)) {
    Object.defineProperty(window, 'PointerEvent', {
      configurable: true,
      value: MouseEvent,
    });
  }
});

let warn: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
});
afterEach(() => {
  warn.mockRestore();
});
const warnings = () => warn.mock.calls.map((call) => String(call[0]));

const renderNucleon = (node: ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

/** Reports the design it renders in. */
const DesignProbe = ({ id }: { id: string }) => (
  <span data-testid={id} data-design={useDesign()} />
);

const layer = (id = 'dropdown') =>
  screen.queryByTestId(`popover-${id}-content`);
const trigger = (id = 'dropdown') => screen.getByTestId(`popover-${id}-trigger`);

describe('NucleonDropdown.map', () => {
  it('names a decision row for every mapping', () => {
    const rows = Object.values(MAPPING).map(
      (text) => /\(dropdown-(\d\d)\)/.exec(text)?.[1],
    );
    expect(rows).toEqual(
      Array.from({ length: 18 }, (_, index) =>
        String(index + 1).padStart(2, '0'),
      ),
    );
  });

  it('sends hover / focus triggers and behaviour popoverProps to legacy', () => {
    expect(dropdownFallbackReason({})).toBeUndefined();
    expect(
      dropdownFallbackReason({
        trigger: ['click'],
        popoverProps: { testId: 'x', offsetConfig: { mainAxis: 4 } },
      }),
    ).toBeUndefined();
    expect(dropdownFallbackReason({ trigger: 'hover' })?.prop).toBe(
      'trigger="hover"',
    );
    expect(
      dropdownFallbackReason({
        trigger: 'click',
        popoverProps: { trigger: 'focus' },
      })?.prop,
    ).toBe('trigger="focus"');
    expect(
      dropdownFallbackReason({
        popoverProps: { dismissConfig: {}, closeOnFocusOut: false },
      })?.prop,
    ).toBe('popoverProps.dismissConfig / closeOnFocusOut');
  });

  it('turns a size into a width', () => {
    expect(toWidth('small')).toEqual({
      style: { width: 216 },
      isAnchorWidth: false,
    });
    expect(toWidth(400).style).toEqual({ width: 400 });
    expect(toWidth('match-trigger')).toEqual({
      style: {},
      isAnchorWidth: true,
    });
    expect(toWidth('min-match-trigger').style).toEqual({
      minWidth: 'var(--anchor-width)',
    });
    expect(toWidth('auto').style).toEqual({});
    expect(toWidth(undefined).style).toEqual({});
  });

  it('keeps the legacy test ids and the closing selector', () => {
    expect(testIds(undefined)).toEqual({
      trigger: 'popover-dropdown-trigger',
      content: 'popover-dropdown-content',
    });
    expect(testIds('picker').content).toBe('popover-picker-content');
    expect(closingItemSelector(true)).toBe('[role="menuitem"]');
    expect(closingItemSelector('.row')).toBe('.row');
    expect(closingItemSelector(false)).toBeUndefined();
  });

  it('groups a dataSource into Nucleon rows', () => {
    const { entries, notes } = toMenuEntries([
      { text: 'Edit', key: 'edit', prefixel: (hovered) => `p${hovered}` },
      { type: 'divider' },
      { type: 'header', text: 'Danger zone' },
      { text: 'Delete', type: 'danger', checked: true, ordered: true },
      { text: 'More', subMenu: [{ text: 'Inner', size: 'large' }] },
    ]);

    expect(entries.map((entry) => entry.kind)).toEqual([
      'item',
      'separator',
      'group',
    ]);
    const [edit, , group] = entries;
    expect(edit).toMatchObject({ key: 'edit', label: 'Edit', leading: 'pfalse' });
    expect(group.kind === 'group' && group.entries).toMatchObject([
      { label: 'Delete', isDestructive: true, isChecked: true },
      { label: 'More', subMenu: [{ label: 'Inner' }] },
    ]);
    expect(notes.map((note) => note.prop)).toEqual([
      'dataSource[].ordered',
      'dataSource[].size',
    ]);
  });

  it('sends search, windowing, footers, copy rows and hover tooltips to legacy', () => {
    const dataSource: ListItemProps[] = [{ text: 'A' }];
    expect(menuFallbackReason({ dataSource })).toBeUndefined();
    expect(menuFallbackReason({ dataSource, withSearch: true })?.prop).toBe(
      'withSearch',
    );
    expect(menuFallbackReason({ dataSource, virtualised: true })?.prop).toBe(
      'virtualised',
    );
    expect(menuFallbackReason({ dataSource, footer: 'x' })?.prop).toBe(
      'footer',
    );
    expect(
      menuFallbackReason({
        dataSource: [{ text: 'A', renderHoverTooltip: () => <span /> }],
      })?.prop,
    ).toBe('dataSource[].renderHoverTooltip');
    expect(menuFallbackReason({ dataSource, trigger: 'hover' })?.prop).toBe(
      'trigger="hover"',
    );
  });

  it('reads copy rows as ds-list-item does', () => {
    expect(toCopyConfig({ copyable: true })).toBeUndefined();
    expect(toCopyConfig({ copyable: true, copyValue: 'a', disabled: true })).toBeUndefined();
    expect(toCopyConfig({ copyable: true, copyValue: 'a' })).toEqual({
      value: 'a',
      copiedLabel: undefined,
      resetAfter: 1000,
      clickDelay: 700,
    });
    expect(
      toCopyConfig({
        copyable: {
          copyValue: 'b',
          copiedLabel: 'Copied',
          timeToReset: 300,
          delayClickEvent: false,
        },
      }),
    ).toEqual({ value: 'b', copiedLabel: 'Copied', resetAfter: 300, clickDelay: 0 });
  });

  it('builds the legacy onClick argument without the handlers', () => {
    const onClick = vi.fn();
    const data = toItemData({ text: 'A', onClick, disabled: false }, 'a', 'ev');
    expect(data).toEqual({
      key: 'a',
      item: { text: 'A', disabled: false },
      domEvent: 'ev',
    });
  });
});

describe('NucleonDropdown', () => {
  it('keeps the legacy DOM contract (no new violation)', () => {
    const props = {
      overlay: <div>Overlay</div>,
      children: <button type="button">Open</button>,
    };
    const legacy = checkDesignContract({
      name: 'dropdown',
      Component: Dropdown,
      props,
      designs: ['legacy'],
    }).map((violation) => violation.replace('[legacy] ', ''));
    const nucleon = checkDesignContract({
      name: 'dropdown',
      Component: Dropdown,
      props,
      designs: ['nucleon'],
    }).map((violation) => violation.replace('[nucleon] ', ''));

    expect(nucleon).toEqual(legacy);
  });

  it('opens a Nucleon Popup with the legacy hooks', () => {
    renderNucleon(
      <Dropdown
        overlay={<div>Overlay</div>}
        overlayClassName="mine"
        data-testid="layer-attr"
      >
        <button type="button">Open</button>
      </Dropdown>,
    );
    expect(trigger()).toHaveAttribute('data-popover-trigger', 'true');
    expect(trigger().tagName).toBe('SPAN');
    // Legacy's wrapper span is not a control of its own: the caller's button is.
    expect(trigger()).not.toHaveAttribute('role');
    expect(trigger()).not.toHaveAttribute('tabindex');
    expect(layer()).toBeNull();

    fireEvent.click(trigger());

    const content = layer();
    expect(content).toHaveAttribute('data-slot', 'popup');
    expect(content).toHaveAttribute('data-popover-content', 'true');
    expect(content).toHaveAttribute('data-popover-dropdown', 'true');
    // The caller's attributes and class sit on an inner box, as on legacy's overlay.
    const box = screen.getByTestId('layer-attr');
    expect(content).toContainElement(box);
    expect(box).toHaveClass('mine');
    expect(box).toHaveTextContent('Overlay');
  });

  it('renders an asChild trigger itself and keeps its own test id', () => {
    renderNucleon(
      <Dropdown asChild overlay={<div>Overlay</div>} popoverProps={{ testId: 'x' }}>
        <button type="button" data-testid="mine">
          Open
        </button>
      </Dropdown>,
    );
    const button = screen.getByTestId('mine');
    expect(button.tagName).toBe('BUTTON');
    expect(button).toHaveAttribute('data-popover-trigger', 'true');

    fireEvent.click(button);
    expect(layer('x')).toHaveTextContent('Overlay');
  });

  it('follows open / onOpenChange and calls onDismiss on Escape', async () => {
    const onOpenChange = vi.fn();
    const onDismiss = vi.fn();
    const { rerender } = renderNucleon(
      <Dropdown
        open
        onOpenChange={onOpenChange}
        onDismiss={onDismiss}
        overlay={<button type="button">Inside</button>}
      >
        <button type="button">Open</button>
      </Dropdown>,
    );
    fireEvent.keyDown(await screen.findByText('Inside'), { key: 'Escape' });

    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(onDismiss).toHaveBeenCalledTimes(1);
    expect(onDismiss.mock.calls[0][1]).toBe('escape-key');

    rerender(
      <Dropdown open={false} overlay={<div>Inside</div>}>
        <button type="button">Open</button>
      </Dropdown>,
    );
  });

  it('closes on a menu item press with hideOnItemClick, and on a selector', () => {
    vi.useFakeTimers();
    try {
      renderNucleon(
        <Dropdown
          hideOnItemClick
          overlay={
            <div>
              <div role="menuitem">Pick</div>
              <div className="row">Row</div>
            </div>
          }
        >
          <button type="button">Open</button>
        </Dropdown>,
      );
      fireEvent.click(trigger());
      fireEvent.click(screen.getByText('Row'));
      act(() => vi.runAllTimers());
      expect(screen.getByText('Row')).toBeInTheDocument();

      fireEvent.click(screen.getByText('Pick'));
      act(() => vi.runAllTimers());
      expect(screen.queryByText('Pick')).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it('gives ds-list-item rows the dropdown context: a row press closes', () => {
    vi.useFakeTimers();
    try {
      const onClick = vi.fn();
      renderNucleon(
        <Dropdown
          hideOnItemClick
          overlay={<ListItem onClick={onClick}>First</ListItem>}
        >
          <button type="button">Open</button>
        </Dropdown>,
      );
      fireEvent.click(trigger());
      fireEvent.click(screen.getByText('First'));
      act(() => vi.runAllTimers());

      expect(onClick).toHaveBeenCalledTimes(1);
      expect(screen.queryByText('First')).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it('moves the focus over the rows with the arrow keys', async () => {
    renderNucleon(
      <Dropdown
        open
        overlay={
          <>
            <ListItem>First</ListItem>
            <ListItem>Second</ListItem>
          </>
        }
      >
        <button type="button">Open</button>
      </Dropdown>,
    );
    const content = await screen.findByTestId('popover-dropdown-content');
    const row = (text: string) =>
      screen.getByText(text).closest('[role="menuitem"]');

    fireEvent.keyDown(content, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(row('First'));
    fireEvent.keyDown(content, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(row('Second'));
    fireEvent.keyDown(content, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(row('First'));
    fireEvent.keyDown(content, { key: 'End' });
    expect(document.activeElement).toBe(row('Second'));
  });

  it('sizes the layer and renders a split footer', async () => {
    renderNucleon(
      <Dropdown
        open
        overlayClassName="box"
        size="small"
        overlay={<div>Overlay</div>}
        footer={{ left: 'Note', right: <button type="button">Apply</button> }}
      >
        <button type="button">Open</button>
      </Dropdown>,
    );
    const content = await screen.findByTestId('popover-dropdown-content');
    expect(content.querySelector('.box')).toHaveStyle({ width: '216px' });
    const footer = screen.getByTestId('ds-dropdown-footer');
    expect(within(footer).getByText('Note')).toBeInTheDocument();
    expect(within(footer).getByText('Apply')).toBeInTheDocument();
  });

  it('marks a match-trigger layer as anchor-wide', async () => {
    renderNucleon(
      <Dropdown open size="match-trigger" overlay={<div>Overlay</div>}>
        <button type="button">Open</button>
      </Dropdown>,
    );
    expect(
      await screen.findByTestId('popover-dropdown-content'),
    ).toHaveAttribute('data-anchor-width');
  });

  it('renders only the trigger when disabled', () => {
    renderNucleon(
      <Dropdown disabled overlay={<div>Overlay</div>}>
        <button type="button">Open</button>
      </Dropdown>,
    );
    expect(screen.getByText('Open').parentElement).not.toHaveAttribute(
      'data-popover-trigger',
    );
  });

  it('warns about popoverProps the Popup drops', () => {
    renderNucleon(
      <Dropdown
        overlay={<div>Overlay</div>}
        popoverProps={{ flipConfig: {}, transitionDuration: 0 }}
      >
        <button type="button">Open</button>
      </Dropdown>,
    );
    expect(warnings().join('\n')).toContain(
      'ds-dropdown popoverProps.flipConfig / transitionDuration',
    );
  });

  // Legacy rendering last: once the legacy Popover's styles are injected, jsdom's nwsapi trips over
  // Base UI's ids in later specs.
  it('renders a hover dropdown legacy; the overlay keeps the outer design', () => {
    renderNucleon(
      <Dropdown open trigger="hover" overlay={<DesignProbe id="probe" />}>
        <button type="button">Open</button>
      </Dropdown>,
    );
    expect(layer()).not.toHaveAttribute('data-slot');
    expect(screen.getByTestId('probe')).toHaveAttribute(
      'data-design',
      'nucleon',
    );
    expect(warnings().join('\n')).toContain('ds-dropdown trigger="hover"');
  });

  it('renders legacy outside nucleon', () => {
    renderWithProvider(
      <Dropdown open overlay={<div>Overlay</div>}>
        <button type="button">Open</button>
      </Dropdown>,
    );
    expect(layer()).not.toHaveAttribute('data-slot');
  });
});

const menuItems = (onClick = vi.fn()): ListItemProps[] => [
  { text: 'Edit', key: 'edit', onClick },
  { type: 'divider' },
  { type: 'header', text: 'Danger zone' },
  { text: 'Delete', key: 'delete', type: 'danger', checked: true },
];

describe('NucleonDropdownMenu', () => {
  it('renders the dataSource as a Nucleon menu', () => {
    renderNucleon(
      <DropdownMenu dataSource={menuItems()}>
        <button type="button">Open</button>
      </DropdownMenu>,
    );
    fireEvent.click(trigger());

    const menu = screen.getByRole('menu');
    expect(menu).toHaveAttribute('data-slot', 'dropdown-menu');
    expect(menu).toHaveAttribute('data-popover-dropdown-menu', 'true');
    expect(
      within(menu)
        .getAllByRole('menuitem')
        .map((item) => item.textContent),
    ).toEqual(['Edit', 'Delete']);
    expect(within(menu).getByRole('separator')).toBeInTheDocument();
    expect(within(menu).getByText('Danger zone')).toBeInTheDocument();
    const remove = within(menu).getByRole('menuitem', { name: 'Delete' });
    expect(remove).toHaveAttribute('data-destructive', 'true');
    expect(remove.querySelector('[data-slot="icon"]')).not.toBeNull();
  });

  it('calls an item onClick with the legacy argument and closes', () => {
    const onClick = vi.fn();
    renderNucleon(
      <DropdownMenu dataSource={menuItems(onClick)}>
        <button type="button">Open</button>
      </DropdownMenu>,
    );
    fireEvent.click(trigger());
    fireEvent.click(screen.getByRole('menuitem', { name: 'Edit' }));

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onClick.mock.calls[0][0]).toMatchObject({
      key: 'edit',
      item: { text: 'Edit' },
    });
    expect(screen.queryByRole('menu')).toBeNull();
  });

  it('copies a copy row, shows its copied label, then runs onClick and closes', () => {
    vi.useFakeTimers();
    try {
      const onClick = vi.fn();
      renderNucleon(
        <DropdownMenu
          dataSource={[
            {
              text: 'Copy ID',
              key: 'copy',
              onClick,
              copyable: { copyValue: 'id-1', copiedLabel: 'Copied' },
            },
          ]}
        >
          <button type="button">Open</button>
        </DropdownMenu>,
      );
      fireEvent.click(trigger());
      fireEvent.click(screen.getByRole('menuitem', { name: 'Copy ID' }));

      expect(copyMock).toHaveBeenCalledWith('id-1');
      expect(screen.getByRole('menuitem', { name: 'Copied' })).toBeInTheDocument();
      expect(onClick).not.toHaveBeenCalled();

      act(() => vi.advanceTimersByTime(700));
      expect(onClick).toHaveBeenCalledTimes(1);
      expect(onClick.mock.calls[0][0]).toMatchObject({ key: 'copy' });
      act(() => vi.runAllTimers());
      expect(screen.queryByRole('menu')).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it('stays open with hideOnItemClick={false}', () => {
    renderNucleon(
      <DropdownMenu hideOnItemClick={false} dataSource={menuItems()}>
        <button type="button">Open</button>
      </DropdownMenu>,
    );
    fireEvent.click(trigger());
    fireEvent.click(screen.getByRole('menuitem', { name: 'Edit' }));
    expect(screen.getByRole('menu')).toBeInTheDocument();
  });

  it('renders a subMenu as a submenu trigger', () => {
    renderNucleon(
      <DropdownMenu
        dataSource={[{ text: 'More', subMenu: [{ text: 'Inner' }] }]}
      >
        <button type="button">Open</button>
      </DropdownMenu>,
    );
    fireEvent.click(trigger());
    expect(screen.getByRole('menuitem', { name: 'More' })).toHaveAttribute(
      'aria-haspopup',
      'menu',
    );
  });

  it('renders only the trigger for an empty dataSource', () => {
    renderNucleon(
      <DropdownMenu dataSource={[]}>
        <button type="button">Open</button>
      </DropdownMenu>,
    );
    expect(screen.queryByTestId('popover-dropdown-trigger')).toBeNull();
  });

  it('warns about item props a Nucleon row drops', () => {
    renderNucleon(
      <DropdownMenu
        maxVisibleItems={3}
        dataSource={[{ text: 'A', ordered: true }]}
      >
        <button type="button">Open</button>
      </DropdownMenu>,
    );
    const text = warnings().join('\n');
    expect(text).toContain('ds-dropdown dataSource[].ordered');
    expect(text).toContain('ds-dropdown maxVisibleItems');
  });

  it('renders a search menu legacy in a LegacyDesignScope; caller content keeps the outer design', () => {
    const Trigger = forwardRef<HTMLButtonElement>((props, ref) => (
      <button type="button" ref={ref} data-design={useDesign()} {...props}>
        Open
      </button>
    ));
    renderNucleon(
      <DropdownMenu
        asChild
        open
        withSearch
        dataSource={[{ text: 'A', prefixel: <DesignProbe id="prefix" /> }]}
      >
        <Trigger />
      </DropdownMenu>,
    );
    expect(screen.getByText('Open')).toHaveAttribute('data-design', 'nucleon');
    expect(screen.getByText('Open')).toHaveAttribute(
      'data-popover-trigger',
      'true',
    );
    expect(screen.getByTestId('prefix')).toHaveAttribute(
      'data-design',
      'nucleon',
    );
    expect(layer()).not.toHaveAttribute('data-slot');
    expect(screen.queryByRole('menu')).toBeNull();
    // The fallback's own ds-search-bar renders legacy inside the scope.
    expect(
      screen.getByPlaceholderText('Search').closest('[data-slot]'),
    ).toBeNull();
    expect(warnings().join('\n')).toContain('ds-dropdown withSearch');
  });
});
