import { fireEvent, screen, within } from '@testing-library/react';
import React, { type ReactNode } from 'react';

import { checkDesignContract, renderWithProvider } from '@synerise/ds-core/testing';
import Button from '@synerise/ds-button';

import { GroupItem } from '../../components/GroupItem/GroupItem';
import { Header } from '../../components/Header/Header';
import { ListWrapper } from '../../components/ListWrapper/ListWrapper';
import ListItem from '../../ListItem';
import {
  MAPPING,
  STATIC_CLASSES,
  toIndentPadding,
} from '../NucleonListItem.map';

const renderNucleon = (node: ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

const row = () => screen.getByTestId('ds-list-item');

describe('NucleonListItem.map', () => {
  it('indents nested rows by Nucleon steps', () => {
    expect(toIndentPadding(undefined)).toBeUndefined();
    expect(toIndentPadding(0)).toBeUndefined();
    expect(toIndentPadding(2)).toBe(
      'calc(var(--nucleon-space-2) + 2 * var(--nucleon-space-5))',
    );
  });

  it('documents every row prop', () => {
    expect(Object.keys(MAPPING)).toEqual(
      expect.arrayContaining([
        'selected',
        'checked',
        'noHover',
        'disabled',
        'size',
        'prefixel',
        'suffixel',
        'subMenu',
        'indentLevel',
        'highlight',
        'ordered',
        'featured',
      ]),
    );
  });
});

describe('ListItem design contract', () => {
  it('keeps the root contract in both designs', () => {
    expect(
      checkDesignContract({
        name: 'list-item',
        Component: ListItem,
        props: { text: 'Row', prefixel: <span>P</span>, suffixel: 'S' },
        builtInTestIds: ['list-item-prefix', 'list-item-suffix'],
      }),
    ).toEqual([]);
  });
});

describe('ListItem under design="nucleon"', () => {
  it('renders a Nucleon Item with the legacy hooks', () => {
    renderNucleon(
      <ListItem prefixel={<span>P</span>} suffixel="S" description="D">
        Row
      </ListItem>,
    );
    expect(row()).toHaveAttribute('data-slot', 'item');
    expect(row()).toHaveAttribute('role', 'menuitem');
    expect(row()).toHaveAttribute('tabindex', '0');
    expect(row()).toHaveClass(
      'ds-list-item',
      'ds-list-item-inner',
      STATIC_CLASSES.wrapper,
      STATIC_CLASSES.inner,
    );
    expect(screen.getByTestId('list-item-prefix')).toHaveAttribute(
      'data-slot',
      'item-leading',
    );
    expect(screen.getByTestId('list-item-prefix')).toHaveClass(
      STATIC_CLASSES.prefix,
    );
    const content = row().querySelector('.ds-list-item-content');
    expect(content).toHaveAttribute('data-slot', 'item-content');
    expect(content).toHaveClass(STATIC_CLASSES.content);
    expect(within(row()).getByText('Row')).toHaveAttribute(
      'data-slot',
      'item-label',
    );
    expect(screen.getByTestId('list-item-suffix')).toHaveAttribute(
      'data-slot',
      'item-trailing',
    );
    expect(screen.getByTestId('list-item-suffix')).toHaveClass(
      STATIC_CLASSES.suffix,
    );
  });

  it('stays legacy under the default design', () => {
    renderWithProvider(<ListItem>Row</ListItem>);
    expect(row()).not.toHaveAttribute('data-slot');
  });

  it('lets a consumer test id win, as before', () => {
    renderNucleon(<ListItem data-testid="mine">Row</ListItem>);
    expect(screen.getByTestId('mine')).toHaveAttribute('data-slot', 'item');
  });

  it('calls onClick with the legacy payload and a ListWrapper handler', () => {
    const onClick = vi.fn();
    const onListClick = vi.fn();
    renderNucleon(
      <ListWrapper onClick={onListClick}>
        <ListItem itemKey="a" onClick={onClick}>
          Row
        </ListItem>
      </ListWrapper>,
    );
    fireEvent.click(row());
    expect(onClick).toHaveBeenCalledWith(
      expect.objectContaining({ key: 'a', domEvent: expect.anything() }),
    );
    expect(onListClick).toHaveBeenCalledTimes(1);
  });

  it('maps selected, noHover and disabled to Nucleon states', () => {
    const onClick = vi.fn();
    const { rerender } = renderNucleon(<ListItem selected>Row</ListItem>);
    expect(row()).toHaveAttribute('data-active');
    rerender(<ListItem noHover>Row</ListItem>);
    expect(row()).toHaveAttribute('data-static');
    rerender(
      <ListItem disabled onClick={onClick}>
        Row
      </ListItem>,
    );
    expect(row()).toHaveAttribute('aria-disabled', 'true');
    expect(row()).toHaveAttribute('tabindex', '-1');
    fireEvent.click(row());
    expect(onClick).not.toHaveBeenCalled();
  });

  it('shows checked as a check in the suffix and keeps the class', () => {
    renderNucleon(<ListItem checked>Row</ListItem>);
    expect(row()).toHaveClass('ds-list-item-selected');
    expect(row()).not.toHaveAttribute('aria-selected');
    expect(
      within(screen.getByTestId('list-item-suffix')).getByTestId(
        'ds-icon-check-s',
      ),
    ).toBeInTheDocument();
  });

  it('renders the description where legacy does: large and auto rows', () => {
    const { rerender } = renderNucleon(
      <ListItem description="Details">Row</ListItem>,
    );
    expect(screen.queryByText('Details')).toBeNull();
    rerender(
      <ListItem size="large" description="Details">
        Row
      </ListItem>,
    );
    expect(screen.getByText('Details')).toHaveAttribute(
      'data-slot',
      'item-description',
    );
  });

  it('gives a danger row the destructive label tone', () => {
    renderNucleon(<ListItem type="danger">Delete</ListItem>);
    expect(row()).not.toHaveAttribute('data-ds-tone');
    expect(screen.getByText('Delete')).toHaveAttribute(
      'data-tone',
      'destructive',
    );
  });

  it('reveals a hover suffix on hover and keeps it mounted', () => {
    renderNucleon(
      <ListItem suffixel="S" suffixVisibilityTrigger="hover">
        Row
      </ListItem>,
    );
    const suffix = screen.getByTestId('list-item-suffix');
    expect(suffix).toHaveStyle({ opacity: '0' });
    fireEvent.mouseOver(row());
    expect(suffix).not.toHaveStyle({ opacity: '0' });
  });

  it('reveals a select row suffix on hover by default', () => {
    renderNucleon(
      <ListItem type="select" suffixel="S">
        Row
      </ListItem>,
    );
    expect(screen.getByTestId('list-item-suffix')).toHaveStyle({
      opacity: '0',
    });
  });

  it('toggles a sub-menu from its suffix button without firing onClick', () => {
    const onClick = vi.fn();
    const onSubMenuToggle = vi.fn();
    renderNucleon(
      <ListItem
        selectableParent
        onClick={onClick}
        onSubMenuToggle={onSubMenuToggle}
        subMenu={[{ text: 'Child', itemKey: 'c' }]}
      >
        Parent
      </ListItem>,
    );
    const toggle = screen.getByTestId('list-item-submenu-toggle');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    fireEvent.keyDown(toggle, { key: 'Enter' });
    expect(onSubMenuToggle).toHaveBeenCalledWith(true);
    expect(onClick).not.toHaveBeenCalled();
    fireEvent.click(toggle);
    expect(onSubMenuToggle).toHaveBeenLastCalledWith(false);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('indents nested rows', () => {
    renderNucleon(<ListItem indentLevel={1}>Row</ListItem>);
    expect(row().style.paddingInlineStart).toBe(
      'calc(var(--nucleon-space-2) + 1 * var(--nucleon-space-5))',
    );
  });

  it('keeps the highlight spans', () => {
    renderNucleon(<ListItem highlight="ow">Row</ListItem>);
    expect(screen.getAllByTestId('ds-list-item-highlight').length).toBe(1);
  });

  it('warns when ordered or featured is dropped', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    renderNucleon(
      <ListItem ordered featured>
        Row
      </ListItem>,
    );
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('[nucleon-compat] ds-list-item ordered'),
    );
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('[nucleon-compat] ds-list-item featured'),
    );
    warn.mockRestore();
  });

  it('renders a header row as a menu GroupLabel', () => {
    const { container } = renderNucleon(<ListItem type="header" text="Group" />);
    const label = container.querySelector('[data-slot="group-label"]');
    expect(label).toHaveAttribute('data-inset', 'menu');
    expect(label).toHaveClass(STATIC_CLASSES.header);
    expect(label).toHaveTextContent('Group');
  });

  // ListItem passes Header no tooltip; Header takes one when rendered directly.
  it('puts a header tooltip trigger in the GroupLabel trailing', () => {
    const { container } = renderNucleon(<Header tooltip="More" text="Group" />);
    const label = container.querySelector('[data-slot="group-label"]');
    expect(label).toHaveAttribute('data-inset', 'menu');
    expect(label).toHaveClass(STATIC_CLASSES.header);
    expect(label).toHaveTextContent('Group');
    expect(
      container.querySelector('[data-slot="group-label-trailing"]'),
    ).toBeInTheDocument();
  });

  it('renders a divider as a Nucleon separator', () => {
    const { container } = renderNucleon(<ListItem type="divider" />);
    expect(container.querySelector('[role="separator"]')).toBeInTheDocument();
  });

  it('renders a GroupItem title as a GroupLabel', () => {
    const { container } = renderNucleon(
      <GroupItem title="Title" items={[{ text: 'A', itemKey: 'a' }]} />,
    );
    expect(
      container.querySelector('[data-slot="group-label"]'),
    ).toHaveTextContent('Title');
  });

  it('leaves consumer content in the outer design', () => {
    renderNucleon(<ListItem suffixel={<Button>Go</Button>}>Row</ListItem>);
    expect(screen.getByRole('button', { name: 'Go' })).toHaveAttribute(
      'data-slot',
      'button',
    );
  });
});
