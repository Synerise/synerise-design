import React from 'react';

import { renderWithProvider } from '@synerise/ds-core/testing';
import { cleanup, fireEvent, screen, within, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import ItemsRoll from '../ItemsRoll';
import { ACTIONS, ITEM_TEXT, propsFactory } from './utils';

const DEFAULT_ITEMS_LENGTH = 100;
const DEFAULT_MAX_TO_SHOW_ITEMS = 10;

afterEach(() => {
  cleanup();
});

describe('ItemsRoll', () => {
  it('renders with default', async () => {
    const onSearch = vi.fn();
    const onSearchClear = vi.fn();
    const onClearAll = vi.fn();
    const onChangeSelection = vi.fn();

    const onItemClick = vi.fn();
    const onItemRemove = vi.fn();

    const props = propsFactory({
      actions: ACTIONS,
      onSearch,
      onSearchClear,
      onClearAll,
      onChangeSelection,
      onItemClick,
      onItemRemove,
    });

    const { container } = renderWithProvider(
      <ItemsRoll {...props} useFooter />,
    );

    const searchInput = container.querySelector('.ds-search-input')!;

    expect(
      await screen.findByText(`${DEFAULT_ITEMS_LENGTH}`),
    ).toBeInTheDocument();
    expect(await screen.findByText('Change selection')).toBeInTheDocument();
    expect(
      await screen.findByText(`${DEFAULT_MAX_TO_SHOW_ITEMS}`),
    ).toBeInTheDocument();
    expect(container.querySelectorAll(`.items-roll-list-item`).length).toBe(
      DEFAULT_MAX_TO_SHOW_ITEMS,
    );
    expect(await screen.findByText(`Clear all`)).toBeInTheDocument();
    expect(container.querySelectorAll('.ds-divider-line').length).toBe(2);
    expect(searchInput.getAttribute('placeholder')).toBe('Search...');
    expect(searchInput).toHaveValue('');

    const firstListItem = container.querySelectorAll(
      '.items-roll-list-item',
    )[0] as HTMLDivElement;

    fireEvent.mouseOver(firstListItem);

    const removeIcon = container.querySelector(
      '.element-remove-icon',
    ) as HTMLDivElement;

    expect(removeIcon).toBeInTheDocument();

    fireEvent.click(firstListItem);

    expect(onItemClick).toHaveBeenCalledTimes(1);

    fireEvent.click(removeIcon);

    expect(onItemRemove).toHaveBeenCalledTimes(1);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    const actionMenuTrigger = await screen.findByTestId('popover-items-roll-actions-trigger');

    fireEvent.click(actionMenuTrigger);

    const dropdown = await screen.findByRole('dialog');
    
    expect(await screen.findByText('Import')).toBeInTheDocument();
    expect(await screen.findByText('Export')).toBeInTheDocument();
    expect(within(dropdown).queryAllByRole('menuitem').length).toBe(2);
  });

  it('renders without change selection when onChangeSelection is NOT provided', () => {
    const onSearch = vi.fn();
    const onSearchClear = vi.fn();
    const onClearAll = vi.fn();

    const props = propsFactory({
      onSearch,
      onSearchClear,
      onClearAll,
    });

    renderWithProvider(<ItemsRoll {...props} useFooter />);

    expect(screen.queryAllByText('Change selection').length).toBe(0);
  });

  it('renders without actions menu', () => {
    const onSearch = vi.fn();
    const onSearchClear = vi.fn();
    const onClearAll = vi.fn();

    const props = propsFactory({
      onSearch,
      onSearchClear,
      onClearAll,
    });

    renderWithProvider(<ItemsRoll {...props} useFooter />);

    expect(
      screen.queryByTestId('popover-items-roll-actions-trigger'),
    ).not.toBeInTheDocument();
  });

  it('renders without footer', () => {
    const onSearch = vi.fn();
    const onSearchClear = vi.fn();
    const onClearAll = vi.fn();

    const props = propsFactory({
      onSearch,
      onSearchClear,
      onClearAll,
    });

    renderWithProvider(<ItemsRoll {...props} />);

    expect(screen.queryAllByTestId('items-roll-footer').length).toBe(0);
  });

  it('renders with custom texts', async () => {
    const onSearch = vi.fn();
    const onSearchClear = vi.fn();
    const onClearAll = vi.fn();
    const onChangeSelection = vi.fn();

    const props = propsFactory({
      onSearch,
      onSearchClear,
      onClearAll,
      onChangeSelection,
      texts: {
        changeSelectionLabel: 'Custom Change Selection',
      },
    });

    renderWithProvider(<ItemsRoll {...props} />);

    expect(
      await screen.findByText('Custom Change Selection'),
    ).toBeInTheDocument();
  });

  it('renders with grouped list', async () => {
    const onSearch = vi.fn();
    const onSearchClear = vi.fn();
    const onClearAll = vi.fn();
    const onChangeSelection = vi.fn();
    const groups = ['Params', 'Attributes'];

    const props = propsFactory(
      {
        onSearch,
        onSearchClear,
        onClearAll,
        onChangeSelection,
      },
      {
        groups,
      },
    );

    renderWithProvider(<ItemsRoll {...props} groups={groups} />);

    expect(await screen.findByText('Params')).toBeInTheDocument();
    expect(await screen.findByText('Attributes')).toBeInTheDocument();
  });

  it('fire onSearch', () => {
    const onSearch = vi.fn();
    const onSearchClear = vi.fn();
    const onClearAll = vi.fn();
    const onChangeSelection = vi.fn();

    const props = propsFactory({
      actions: ACTIONS,
      onSearch,
      onSearchClear,
      onClearAll,
      onChangeSelection,
    });

    const { container } = renderWithProvider(
      <ItemsRoll {...props} useFooter />,
    );

    const searchInput = container.querySelector('.ds-search-input') as HTMLElement;

    fireEvent.change(searchInput, {
      target: { value: '5' },
    });

    expect(onSearch).toHaveBeenCalledTimes(1);
  });

  it('render Input with Value', () => {
    const onSearch = vi.fn();
    const onSearchClear = vi.fn();
    const onClearAll = vi.fn();
    const onChangeSelection = vi.fn();

    const props = propsFactory(
      {
        actions: ACTIONS,
        onSearch,
        onSearchClear,
        onClearAll,
        onChangeSelection,
      },
      undefined,
      true,
    );

    const { container } = renderWithProvider(
      <ItemsRoll {...props} useFooter />,
    );

    const searchInput = container.querySelector('.ds-search-input') as HTMLElement;

    expect(searchInput.getAttribute('value')).toBe('5');
  });

  it('fire onClearAll', async () => {
    const onSearch = vi.fn();
    const onSearchClear = vi.fn();
    const onClearAll = vi.fn();
    const onChangeSelection = vi.fn();
    const YES_LABEL = 'YES_LABEL'

    const props = propsFactory({
      onSearch,
      onSearchClear,
      onClearAll,
      onChangeSelection,
      texts: {
        popconfirmYesLabel: YES_LABEL
      }
    });

    renderWithProvider(<ItemsRoll {...props} useFooter />);

    await userEvent.click(await screen.findByText('Clear all'));
    
    await userEvent.click(await screen.findByText(YES_LABEL));

    await waitFor(() => expect(onClearAll).toHaveBeenCalledTimes(1));
  });

  it('fire onChangeSelection', async () => {
    const onSearch = vi.fn();
    const onSearchClear = vi.fn();
    const onClearAll = vi.fn();
    const onChangeSelection = vi.fn();

    const props = propsFactory({
      onSearch,
      onSearchClear,
      onClearAll,
      onChangeSelection,
    });

    renderWithProvider(<ItemsRoll {...props} />);

    const onChangeSelectionButton = (await screen.findByText(
      'Change selection',
    )) as HTMLElement;

    fireEvent.click(onChangeSelectionButton);

    expect(onChangeSelection).toHaveBeenCalledTimes(1);
  });

  it('renders change selection as a ghost-primary button', async () => {
    const props = propsFactory({ onChangeSelection: vi.fn() });

    renderWithProvider(<ItemsRoll {...props} />);

    const changeSelectionButton = (
      await screen.findByText('Change selection')
    ).closest('button');

    expect(changeSelectionButton).toHaveClass('ds-button-ghost-primary');
  });

  it('renders with No results', async () => {
    const onSearch = vi.fn();
    const onSearchClear = vi.fn();
    const onClearAll = vi.fn();
    const onChangeSelection = vi.fn();

    const props = propsFactory({
      onSearch,
      onSearchClear,
      onClearAll,
      onChangeSelection,
    });

    renderWithProvider(<ItemsRoll {...props} items={[]} useVirtualizedList />);

    expect(await screen.findByText('No results')).toBeInTheDocument();
  });

  it('renders with provided show more / less button', async () => {
    const onSearch = vi.fn();
    const onSearchClear = vi.fn();
    const onClearAll = vi.fn();
    const onChangeSelection = vi.fn();

    const MAX_ITEMS_TO_SHOW = 22;
    const SHOW_MORE_STEP = 33;

    const props = propsFactory({
      onSearch,
      onSearchClear,
      onClearAll,
      onChangeSelection,
      maxToShowItems: MAX_ITEMS_TO_SHOW,
      showMoreStep: SHOW_MORE_STEP,
    });

    renderWithProvider(<ItemsRoll {...props} useFooter />);

    expect(await screen.findByText(`${SHOW_MORE_STEP}`)).toBeInTheDocument();
    expect(
      await screen.findByText(`${ITEM_TEXT}-${MAX_ITEMS_TO_SHOW - 1}`),
    ).toBeInTheDocument();
  });

  it('renders with calculated show more button', async () => {
    const onSearch = vi.fn();
    const onSearchClear = vi.fn();
    const onClearAll = vi.fn();
    const onChangeSelection = vi.fn();

    const SHOW_MORE_STEP = 200;

    const props = propsFactory({
      onSearch,
      onSearchClear,
      onClearAll,
      onChangeSelection,
      showMoreStep: SHOW_MORE_STEP,
    });

    renderWithProvider(<ItemsRoll {...props} useFooter />);

    expect(
      await screen.findByText(`${SHOW_MORE_STEP - 100 - 10}`),
    ).toBeInTheDocument();
  });

  it('renders withChangeSelectionDropdown', async () => {
    const CHANGE_SELECTION_BTN = 'Change selection';
    const onOpenChange = vi.fn();
    const onSearch = vi.fn();
    const onSearchClear = vi.fn();
    const onClearAll = vi.fn();
    const onChangeSelection = vi.fn();
    const changeSelectionDropdownProps = {
      overlay: <div>Overlay content</div>,
      trigger: ['click' as const],
      onOpenChange,
    };

    const props = propsFactory({
      onSearch,
      onSearchClear,
      onClearAll,
      onChangeSelection,
      changeSelectionDropdownProps,
      texts: {
        changeSelectionLabel: CHANGE_SELECTION_BTN,
      },
    });

    renderWithProvider(<ItemsRoll {...props} />);

    fireEvent.click(await screen.findByText(CHANGE_SELECTION_BTN));

    expect(onChangeSelection).toHaveBeenCalled();
    expect(onOpenChange).toHaveBeenCalled();
  });

  it('renders with custom counter', async () => {
    const onSearch = vi.fn();
    const onSearchClear = vi.fn();
    const onClearAll = vi.fn();
    const onChangeSelection = vi.fn();
    const CUSTOM_COUNTER = 'custom counter';
    const renderCount = (count: number) => <>{`${CUSTOM_COUNTER}-${count}`}</>;

    const props = propsFactory({
      onSearch,
      onSearchClear,
      onClearAll,
      onChangeSelection,
    });

    renderWithProvider(<ItemsRoll {...props} renderCount={renderCount} />);

    expect(
      await screen.findByText(`${CUSTOM_COUNTER}-${props.items.length}`),
    ).toBeInTheDocument();
  });
  it('does not render clear / remove buttons if isDisabled prop is true', async () => {
    const onSearch = vi.fn();
    const onSearchClear = vi.fn();
    const onClearAll = vi.fn();
    const onChangeSelection = vi.fn();

    const props = propsFactory({
      onSearch,
      onSearchClear,
      onClearAll,
      onChangeSelection,
    });

    renderWithProvider(<ItemsRoll {...props} isDisabled />);
    expect(await screen.findByText('Change selection')).toBeInTheDocument();
    expect(
      screen.queryByTestId('items-roll-remove-icon'),
    ).not.toBeInTheDocument();
    expect(screen.queryByText('Clear all')).not.toBeInTheDocument();
  });
});
