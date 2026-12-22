import { fireEvent, screen } from '@testing-library/react';
import React from 'react';
import { FormattedMessage } from 'react-intl';

import { renderWithProvider } from '@synerise/ds-core/testing';

import EditableItemsList, { type EditableItemsListProps } from '../../index';
import { readAddButtonProps } from '../NucleonEditableItemsList.map';

type Item = { id: string; name: string };

const ITEMS: Item[] = [
  { id: 'a', name: 'First' },
  { id: 'b', name: 'Second' },
];

const renderList = (
  props: Partial<EditableItemsListProps<Item>> = {},
  design: 'nucleon' | 'legacy' = 'nucleon',
) => {
  const handlers = { onAdd: vi.fn(), onDelete: vi.fn() };
  const view = renderWithProvider(
    <EditableItemsList<Item>
      items={ITEMS}
      addButtonLabel="Add item"
      renderRowElement={(index, item) => (
        <input aria-label={`Field ${index + 1}`} defaultValue={item.name} />
      )}
      {...handlers}
      {...props}
    />,
    undefined,
    { design },
  );
  return { ...view, ...handlers };
};

const removeButtons = () => screen.getAllByRole('button', { name: /Remove/ });

describe('readAddButtonProps', () => {
  it('reads hiding and disabling, and names what Nucleon cannot take', () => {
    expect(
      readAddButtonProps({
        type: 'ghost-primary',
        mode: 'icon-label',
        disabled: true,
        style: { transition: 'none', visibility: 'hidden', maxWidth: '135px' },
        block: true,
      }),
    ).toEqual({ isHidden: true, isDisabled: true, dropped: ['block', 'style.maxWidth'] });
    expect(readAddButtonProps({ type: 'primary' }).dropped).toEqual(['type']);
    expect(readAddButtonProps(undefined)).toEqual({
      isHidden: false,
      isDisabled: false,
      dropped: [],
    });
  });
});

describe('EditableItemsList under design="nucleon"', () => {
  it('renders a plain FieldList whose rows hold the caller content with the legacy test ids', () => {
    const { container } = renderList();
    const root = container.querySelector('[data-slot="field-list"]');
    expect(root).toHaveClass('ds-editable-items-list');
    expect(root).toHaveAttribute('data-variant', 'plain');
    expect(screen.getByTestId('item-a')).toHaveClass('ds-editable-items-list-item');
    expect(screen.getByTestId('item-b')).toContainElement(screen.getByLabelText('Field 2'));
    expect(container.querySelector('[data-slot="field-list-fields"]')).not.toHaveAttribute(
      'data-joined',
    );
  });

  it('removes a row through onDelete with its id and index', () => {
    const { onDelete } = renderList();
    fireEvent.click(removeButtons()[1]);
    expect(onDelete).toHaveBeenCalledWith('b', 1);
  });

  it('names the ✕ with deleteTooltip, or with the row number', () => {
    renderList({ deleteTooltip: 'Delete it' });
    expect(screen.getAllByRole('button', { name: 'Delete it' })).toHaveLength(2);
  });

  it('names the ✕ with the row number when no deleteTooltip is set', () => {
    renderList();
    expect(screen.getByRole('button', { name: 'Remove row 2' })).toBeInTheDocument();
  });

  it('disables the ✕ at minRowLength, 1 by default', () => {
    renderList({ items: [ITEMS[0]] });
    expect(removeButtons()[0]).toBeDisabled();
  });

  it('keeps the ✕ enabled above minRowLength', () => {
    renderList({ items: [ITEMS[0]], minRowLength: 0 });
    expect(removeButtons()[0]).toBeEnabled();
  });

  it('shows no ✕ without onDelete', () => {
    renderList({ onDelete: undefined });
    expect(screen.queryByRole('button', { name: /Remove/ })).toBeNull();
  });

  it('calls onAdd with the click event', () => {
    const { onAdd } = renderList();
    fireEvent.click(screen.getByRole('button', { name: 'Add item' }));
    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onAdd.mock.calls[0][0]).toMatchObject({ type: 'click' });
  });

  it('takes a node as the Add label, and falls back to "Add" when it is empty', () => {
    renderList({
      addButtonLabel: <FormattedMessage id="X.ADD" defaultMessage="Add rule" />,
    });
    expect(screen.getByRole('button', { name: 'Add rule' })).toBeInTheDocument();
  });

  it('names an Add with an empty label "Add"', () => {
    renderList({ addButtonLabel: '' });
    expect(screen.getByRole('button', { name: 'Add' })).toBeInTheDocument();
  });

  it('disables Add at maxRowLength', () => {
    renderList({ maxRowLength: 2 });
    expect(screen.getByRole('button', { name: 'Add item' })).toBeDisabled();
  });

  it('honours a hidden or disabled Add from addButtonProps and warns about the rest', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const { unmount } = renderList({ addButtonProps: { disabled: true, block: true } });
    expect(screen.getByRole('button', { name: 'Add item' })).toBeDisabled();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('addButtonProps.block'));
    unmount();
    renderList({ addButtonProps: { style: { visibility: 'hidden' } } });
    expect(screen.queryByRole('button', { name: 'Add item' })).toBeNull();
    warn.mockRestore();
  });
});

describe('EditableItemsList under the legacy design', () => {
  it('renders no FieldList', () => {
    const { container } = renderList({}, 'legacy');
    expect(container.querySelector('[data-slot="field-list"]')).toBeNull();
    expect(screen.getByTestId('item-a')).toBeInTheDocument();
  });
});
