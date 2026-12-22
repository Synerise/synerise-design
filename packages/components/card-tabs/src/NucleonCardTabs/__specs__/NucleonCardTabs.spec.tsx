import React, { createRef } from 'react';

import { checkDesignContract, renderWithProvider } from '@synerise/ds-core/testing';
import Icon, { FileM } from '@synerise/ds-icon';
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';

import CardTab from '../../CardTab/CardTab';
import { type CardTabProps, prefixType } from '../../CardTab/CardTab.types';
import CardTabs from '../../CardTabs';
import {
  MAPPING,
  mixedActions,
  toCardTabItem,
  toDot,
  toLabels,
  toValues,
} from '../NucleonCardTabs.map';
import { CARD_HOOK, CONTAINER_HOOK, NAME_HOOK } from '../NucleonCardTabs.styles';

const nucleon = (node: React.ReactElement) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

const tab = (id: number, extra: Partial<CardTabProps<number>> = {}) => (
  <CardTab
    key={id}
    id={id}
    name={`Variant ${String.fromCharCode(65 + id)}`}
    prefix={prefixType.TAG}
    tag={String.fromCharCode(65 + id)}
    {...(extra as object)}
  />
);

const cards = () => screen.getAllByTestId('card-tab-container');

describe('NucleonCardTabs map', () => {
  it('gives each card a dot of its chart series and unique values', () => {
    expect([0, 4, 5, 7].map(toDot)).toEqual([
      'chart-1',
      'chart-5',
      'chart-1',
      'chart-3',
    ]);
    expect(toValues([1, 2, 1, 'a'])).toEqual(['1', '2', '1#2', 'a']);
  });

  it('turns a card into an item and names what it drops', () => {
    expect(
      toCardTabItem<number>(
        { id: 1, name: 'A', prefix: prefixType.TAG, tag: 'A', invalidName: true },
        '1',
        0,
      ),
    ).toEqual({
      item: { value: '1', label: 'A', tag: 'A', isInvalid: true, isDisabled: undefined },
      notes: [],
    });
    const icon = toCardTabItem<number>(
      {
        id: 2,
        name: 'B',
        prefix: prefixType.ICON,
        prefixIcon: <Icon component={<FileM />} />,
        color: 'blue-600',
        greyBackground: true,
      },
      '2',
      1,
    );
    expect(icon.item.icon).toBe(FileM);
    expect(icon.notes.map(({ prop }) => prop)).toEqual(['color', 'greyBackground']);
    const dot = toCardTabItem<number>(
      { id: 3, name: 'C', prefix: prefixType.DOT, orderIndex: 6, colorDot: <i /> },
      '3',
      0,
    );
    expect(dot.item.dot).toBe('chart-2');
    expect(dot.notes.map(({ prop }) => prop)).toEqual(['colorDot']);
    expect(
      toCardTabItem<number>(
        { id: 4, name: 'D', prefix: prefixType.ICON, prefixIcon: <span>x</span> },
        '4',
        0,
      ).notes.map(({ prop }) => prop),
    ).toEqual(['prefixIcon']);
  });

  it('keeps the active card enabled, as legacy did', () => {
    const base = { id: 1, name: 'A', prefix: prefixType.HANDLE } as const;
    expect(toCardTabItem<number>({ ...base, disabled: true }, '1', 0).item.isDisabled).toBe(true);
    expect(
      toCardTabItem<number>({ ...base, disabled: true, active: true }, '1', 0).item.isDisabled,
    ).toBeUndefined();
  });

  it('finds the actions some enabled cards lack', () => {
    const remove = vi.fn();
    const base = { name: 'A', prefix: prefixType.HANDLE } as const;
    expect(
      mixedActions<number>([
        { ...base, id: 0 },
        { ...base, id: 1, onRemoveTab: remove },
      ]),
    ).toEqual(['onRemoveTab']);
    expect(
      mixedActions<number>([
        { ...base, id: 0, disabled: true },
        { ...base, id: 1, onRemoveTab: remove },
      ]),
    ).toEqual([]);
  });

  it('reads the menu words from texts', () => {
    expect(
      toLabels({ changeNameTooltip: 'Zmień', removeMenuItem: 'Usuń', duplicateTooltip: <b>D</b> }),
    ).toEqual({
      labels: { rename: 'Zmień', remove: 'Usuń' },
      notes: [{ prop: 'texts.duplicateTooltip', message: expect.any(String) }],
    });
  });

  it('names its decision rows', () => {
    const rows = Object.values(MAPPING).join(' ');
    for (let row = 1; row <= 14; row += 1) {
      expect(rows).toContain(`card-tabs-${String(row).padStart(2, '0')}`);
    }
  });
});

describe('NucleonCardTabs', () => {

  it('keeps the row contract', () => {
    expect(
      checkDesignContract({
        name: 'card-tabs',
        Component: CardTabs,
        props: { children: [tab(0)] },
        builtInTestIds: ['card-tab-container', 'card-tab-name'],
        designs: ['nucleon'],
      }),
    ).toEqual([]);
  });

  it('puts the legacy hooks on the Nucleon parts', () => {
    const ref = createRef<HTMLDivElement>();
    nucleon(
      <CardTabs ref={ref} className="mine" onAddTab={() => undefined}>
        {[tab(0, { active: true, onRemoveTab: vi.fn() }), tab(1, { onRemoveTab: vi.fn() })]}
      </CardTabs>,
    );
    const root = screen.getByTestId('card-tabs-container');
    expect(root).toBe(ref.current);
    expect(root).toHaveAttribute('data-slot', 'card-tabs');
    expect(root).toHaveClass('ds-card-tabs', CONTAINER_HOOK, 'mine');
    expect(cards()).toHaveLength(2);
    expect(cards()[1]).toHaveClass(CARD_HOOK);
    expect(cards()[1]).toHaveAttribute('data-id', '1');
    expect(screen.getAllByTestId('card-tab-name')[0]).toHaveTextContent('Variant A');
    expect(screen.getAllByTestId('card-tab-name')[0]).toHaveClass(NAME_HOOK);
    expect(screen.getAllByTestId('ds-card-tabs-contextmenu')).toHaveLength(2);
    expect(screen.getByTestId('card-tabs-add-button')).toHaveAttribute('data-slot', 'card-tabs-add');
  });

  it('selects a card by its id', () => {
    const onSelectTab = vi.fn();
    nucleon(
      <CardTabs>{[tab(0, { active: true, onSelectTab }), tab(1, { onSelectTab })]}</CardTabs>,
    );
    const tabs = screen.getAllByRole('tab');
    expect(tabs[0]).toHaveAttribute('aria-selected', 'true');
    fireEvent.click(tabs[1]);
    expect(onSelectTab).toHaveBeenCalledWith(1);
  });

  it('marks the prefix, the invalid and the disabled cards', () => {
    nucleon(
      <CardTabs>
        {[
          tab(0, { active: true, disabled: true }),
          tab(1, { disabled: true, invalid: true }),
          <CardTab key="d" id={2} name="Dot" prefix={prefixType.DOT} />,
          <CardTab
            key="i"
            id={3}
            name="Icon"
            prefix={prefixType.ICON}
            prefixIcon={<Icon component={<FileM />} />}
          />,
        ]}
      </CardTabs>,
    );
    const [active, invalid, dot, icon] = cards();
    expect(active).not.toHaveAttribute('data-disabled');
    expect(invalid).toHaveAttribute('data-disabled');
    expect(invalid).toHaveAttribute('data-invalid');
    expect(within(active).getByText('A')).toBeInTheDocument();
    expect(dot.querySelector('[data-dot]')).toHaveAttribute('data-dot', 'chart-3');
    expect(icon.querySelector('svg')).not.toBeNull();
  });

  it('runs the card actions from the ⋯ menu with the legacy words', async () => {
    const onRemoveTab = vi.fn();
    const onDuplicateTab = vi.fn();
    nucleon(
      <CardTabs>
        {[0, 1].map((id) =>
          tab(id, {
            active: id === 0,
            onRemoveTab,
            onDuplicateTab,
            texts: { removeTooltip: 'Usuń' },
          }),
        )}
      </CardTabs>,
    );
    fireEvent.click(screen.getAllByTestId('ds-card-tabs-contextmenu')[0]);
    expect(await screen.findByRole('menuitem', { name: 'Duplicate' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('menuitem', { name: 'Usuń' }));
    expect(onRemoveTab).toHaveBeenCalledWith(0);
    expect(onDuplicateTab).not.toHaveBeenCalled();
  });

  it('leaves Preview out of an actionsAsDropdown card, as its legacy dropdown', async () => {
    nucleon(
      <CardTabs>
        {[0, 1].map((id) =>
          tab(id, {
            active: id === 0,
            actionsAsDropdown: true,
            onPreviewTab: vi.fn(),
            onRemoveTab: vi.fn(),
          }),
        )}
      </CardTabs>,
    );
    fireEvent.click(screen.getAllByTestId('ds-card-tabs-contextmenu')[0]);
    expect(await screen.findByRole('menuitem', { name: 'Remove' })).toBeInTheDocument();
    expect(screen.queryByRole('menuitem', { name: 'Preview' })).toBeNull();
  });

  it('renames on a double click and keeps the name hook', async () => {
    const onChangeName = vi.fn();
    nucleon(<CardTabs>{[tab(0, { active: true, onChangeName }), tab(1, { onChangeName })]}</CardTabs>);
    fireEvent.doubleClick(screen.getAllByRole('tab')[1]);
    const input = cards()[1].querySelector('input') as HTMLInputElement;
    expect(input).toHaveValue('Variant B');
    fireEvent.change(input, { target: { value: 'Renamed' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    act(() => input.blur());
    expect(onChangeName).toHaveBeenCalledWith(1, 'Renamed');
    await waitFor(() => expect(screen.getAllByTestId('card-tab-name')).toHaveLength(2));
  });

  it('adds a card up to the maximum', () => {
    const onAddTab = vi.fn();
    const { rerender } = nucleon(
      <CardTabs onAddTab={onAddTab} addTabLabel="Add variant" maxTabsCount={3}>
        {[tab(0), tab(1)]}
      </CardTabs>,
    );
    const add = screen.getByTestId('card-tabs-add-button');
    expect(add).toHaveTextContent('Add variant');
    fireEvent.click(add);
    expect(onAddTab).toHaveBeenCalledTimes(1);
    rerender(
      <CardTabs onAddTab={onAddTab} maxTabsCount={2}>
        {[tab(0), tab(1)]}
      </CardTabs>,
    );
    expect(screen.getByRole('button', { name: 'Add tab' })).toBeDisabled();
  });

  it('reorders with the handle and reports the cards in the new order', () => {
    const onChangeOrder = vi.fn();
    nucleon(<CardTabs onChangeOrder={onChangeOrder}>{[tab(0, { active: true }), tab(1)]}</CardTabs>);
    const handle = cards()[0].querySelector('[data-slot="reorder-handle"]') as HTMLElement;
    expect(handle).not.toBeNull();
    act(() => handle.focus());
    fireEvent.keyDown(handle, { key: 'ArrowRight' });
    expect(onChangeOrder).toHaveBeenCalledWith([
      expect.objectContaining({ id: 1, orderIndex: 1, draggable: true }),
      expect.objectContaining({ id: 0, orderIndex: 0, draggable: true }),
    ]);
  });

  it('warns about what the cards cannot keep', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    nucleon(
      <CardTabs>
        {[tab(0, { greyBackground: true, suffixIcon: <i />, texts: { removeTooltip: <b>x</b> } })]}
      </CardTabs>,
    );
    const messages = warn.mock.calls.map(([message]) => String(message)).join('\n');
    expect(messages).toContain('ds-card-tabs greyBackground');
    expect(messages).toContain('ds-card-tabs suffixIcon');
    expect(messages).toContain('ds-card-tabs texts.removeTooltip');
    warn.mockRestore();
  });

  it('draws a CardTab outside CardTabs as a row of one', () => {
    const onSelectTab = vi.fn();
    nucleon(
      <div>
        {tab(0, { active: true, onSelectTab })}
        {tab(1, { onSelectTab })}
      </div>,
    );
    expect(screen.getAllByRole('tablist')).toHaveLength(2);
    expect(cards()[1]).toHaveClass(CARD_HOOK);
    expect(screen.queryByTestId('card-tabs-container')).toBeNull();
    fireEvent.click(screen.getAllByRole('tab')[1]);
    expect(onSelectTab).toHaveBeenCalledWith(1);
  });

  // Last: the legacy card's `:has()` rule, once injected, trips jsdom's selector engine on Base UI's ids.
  it('renders legacy outside nucleon', () => {
    renderWithProvider(<CardTabs>{[tab(0), tab(1)]}</CardTabs>);
    expect(document.querySelector('[data-slot="card-tab"]')).toBeNull();
    expect(cards()).toHaveLength(2);
  });

  it('renders the legacy row when cards differ in their actions', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    nucleon(
      <CardTabs>
        {[
          tab(0, { active: true }),
          tab(1, { onRemoveTab: vi.fn() }),
          <CardTab
            key="i"
            id={2}
            name="Icon"
            prefix={prefixType.ICON}
            prefixIcon={<Icon component={<FileM />} />}
            onRemoveTab={vi.fn()}
          />,
        ]}
      </CardTabs>,
    );
    expect(document.querySelector('[data-slot="card-tab"]')).toBeNull();
    expect(cards()).toHaveLength(3);
    // The caller's icon keeps the outer design: a Nucleon Icon inside the legacy card.
    expect(cards()[2].querySelector('[data-slot="icon"]')).not.toBeNull();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('ds-card-tabs onRemoveTab'));
    warn.mockRestore();
  });
});
