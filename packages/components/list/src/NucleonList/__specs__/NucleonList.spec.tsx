import React, { type ReactNode } from 'react';
import styled from 'styled-components';

import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import {
  checkDesignContract,
  declarationsFor,
  renderWithProvider,
} from '@synerise/ds-core/testing';

import { Wrapper as DividerWrapper } from '../../Elements/Divider/Divider.styles';
import { Wrapper as ItemWrapperBox } from '../../Elements/ItemWrapper/ItemWrapper.styles';
import {
  ActionWraper,
  ContentWrapper,
  IconWrapper,
  Wrapper as TextWrapper,
} from '../../Elements/Text/Text.styles';
import List from '../../index';
import { ListHeader, ListItems, ListRoot } from '../../List.styles';
import { MAPPING, resolveRowKey } from '../NucleonList.map';

const renderNucleon = (ui: ReactNode) =>
  renderWithProvider(ui, undefined, { design: 'nucleon' });

const staticClass = (component: object) => String(component).slice(1);
const roots = () => document.querySelectorAll('.ds-list');
const rows = () => document.querySelectorAll('.ds-list-items > li');
const renderText = (item: string) => <List.Item>{item}</List.Item>;

describe('NucleonList map', () => {
  it('names every legacy prop once', () => {
    const was = MAPPING.map((row) => row.was);
    expect(new Set(was).size).toBe(was.length);
  });

  it('keys rows as the legacy list did', () => {
    const item = { id: 'a', n: 1 };
    expect(resolveRowKey(item, 3, (row) => `k-${row.id}`)).toBe('k-a');
    expect(resolveRowKey(item, 3, 'id')).toBe('a');
    expect(resolveRowKey(item, 3, 'n')).toBe(1);
    expect(resolveRowKey(item, 3, undefined)).toBe(3);
    expect(resolveRowKey('text', 3, undefined)).toBe(3);
  });
});

describe('NucleonList', () => {
  it('keeps the same contract as the legacy list', () => {
    const props = { dataSource: ['a'], renderItem: renderText };
    const legacy = checkDesignContract({
      name: 'list',
      Component: List,
      props,
      designs: ['legacy'],
    });
    const nucleon = checkDesignContract({
      name: 'list',
      Component: List,
      props,
      designs: ['nucleon'],
    });
    expect(nucleon).toEqual(
      legacy.map((violation) => violation.replace('[legacy]', '[nucleon]')),
    );
  });

  it('renders the rows in a ul that keeps the legacy hooks', () => {
    renderNucleon(
      <List
        className="mine"
        style={{ width: 200 }}
        data-testid="list"
        dataSource={['A', 'B']}
        renderItem={renderText}
      />,
    );
    const root = screen.getByTestId('list');
    expect(root).toHaveClass('ds-list', 'ant-list', 'mine');
    expect(root).toHaveClass(staticClass(ListRoot));
    expect(root).toHaveStyle({ width: '200px' });
    expect(root.querySelector('ul')).toHaveClass(
      'ds-list-items',
      'ant-list-items',
      staticClass(ListItems),
    );
    expect([...rows()].map((row) => row.textContent)).toEqual(['A', 'B']);
    expect(rows()[0]).toHaveAttribute('data-slot', 'item');
  });

  it('keeps the root node and a styled() override on it', () => {
    const Styled = styled(List)`
      outline-offset: 5px;
    `;
    const view = renderNucleon(
      <Styled dataSource={['A']} renderItem={renderText} />,
    );
    const before = roots()[0];
    expect(declarationsFor(before)).toContain('outline-offset:5px');
    view.rerender(<Styled dataSource={['B']} renderItem={renderText} />);
    expect(roots()[0]).toBe(before);
  });

  it('puts the header in a GroupLabel above the first group only', () => {
    renderNucleon(
      <List
        header="Folders"
        dataSource={[['A'], ['B']]}
        renderItem={renderText}
      />,
    );
    const headers = document.querySelectorAll('.ds-list-header');
    expect(headers).toHaveLength(1);
    expect(headers[0]).toHaveAttribute('data-slot', 'group-label');
    expect(headers[0]).toHaveClass('ant-list-header', staticClass(ListHeader));
    expect(headers[0]).toHaveTextContent('Folders');
    expect(roots()[0]).toContainElement(headers[0] as HTMLElement);
  });

  it('splits nested groups with a solid List.Divider', () => {
    renderNucleon(
      <List dataSource={[['A'], ['B'], ['C']]} renderItem={renderText} />,
    );
    expect(roots()).toHaveLength(3);
    const dividers = document.querySelectorAll(
      `.${staticClass(DividerWrapper)}`,
    );
    expect(dividers).toHaveLength(2);
    expect(dividers[0]?.querySelector('[role="separator"]')).toHaveClass(
      'ds-divider-solid',
    );
  });

  it('puts bordered lists in a Nucleon panel', () => {
    renderNucleon(
      <List bordered dataSource={['A']} renderItem={renderText} />,
    );
    expect(roots()[0]).toHaveAttribute('data-slot', 'surface');
    expect(roots()[0]).toHaveAttribute('data-kind', 'panel');
    expect(roots()[0]).toHaveAttribute('data-padding', 'sm');
  });

  it('shows the loader in place of the rows', () => {
    renderNucleon(
      <List loading dataSource={['A']} renderItem={renderText} />,
    );
    const loading = document.querySelector('.ds-list-loading');
    expect(loading).toHaveClass('ant-list-loading');
    expect(loading?.querySelector('[data-slot="spinner"]')).not.toBeNull();
    expect(rows()).toHaveLength(0);
  });

  it('renders children and loadMore when there are no rows', () => {
    renderNucleon(
      <List dataSource={[]} loadMore={<button type="button">More</button>}>
        No data
      </List>,
    );
    expect(roots()[0]).toHaveTextContent('No data');
    expect(screen.getByRole('button', { name: 'More' })).toBeInTheDocument();
    expect(document.querySelector('.ds-list-items')).toBeNull();
  });

  it('wraps the list in the ds-radio group with radio', () => {
    renderNucleon(
      <List
        radio
        options={{ defaultValue: 'a' }}
        dataSource={['a']}
        renderItem={(item) => <List.ItemWrapper>{item}</List.ItemWrapper>}
      />,
    );
    expect(screen.getByRole('radiogroup')).toContainElement(
      roots()[0] as HTMLElement,
    );
    expect(document.querySelector('.ds-list-items > div')).toHaveClass(
      staticClass(ItemWrapperBox),
    );
  });
});

describe('NucleonList.Item', () => {
  const renderItem = (props: Parameters<typeof List.Item>[0]) =>
    renderNucleon(
      <List dataSource={['x']} renderItem={() => <List.Item {...props} />} />,
    );

  it('renders a Nucleon Item li with icon, label and actions', () => {
    renderItem({
      icon: <i data-testid="icon" />,
      actions: <b data-testid="actions" />,
      children: 'Name',
      className: 'row',
      'data-testid': 'row',
    });
    const row = screen.getByTestId('row');
    expect(row.tagName).toBe('LI');
    expect(row).toHaveClass('row', staticClass(TextWrapper));
    expect(screen.getByTestId('icon').parentElement).toHaveClass(
      staticClass(IconWrapper),
    );
    expect(screen.getByTestId('actions').parentElement).toHaveClass(
      staticClass(ActionWraper),
    );
    expect(row.querySelector('[data-slot="item-label"]')).toHaveTextContent(
      'Name',
    );
  });

  it('keeps `.ds-list-items > li > div` on the content only', () => {
    renderItem({
      icon: <i />,
      actions: <b />,
      children: 'Name',
    });
    const matched = document.querySelectorAll('.ds-list-items > li > div');
    expect(matched).toHaveLength(1);
    expect(matched[0]).toHaveClass(staticClass(ContentWrapper));
  });

  it('turns only the label destructive with danger', () => {
    renderItem({ danger: true, children: 'Delete' });
    expect(document.querySelector('[data-slot="item-label"]')).toHaveAttribute(
      'data-tone',
      'destructive',
    );
  });

  it('is a static row without a tab stop when it has no onSelect', () => {
    renderItem({ children: 'Shown' });
    expect(rows()[0]).toHaveAttribute('data-static');
    expect(rows()[0]).not.toHaveAttribute('tabindex');
  });

  it('calls onSelect on click, Space and Enter on the row', async () => {
    const onSelect = vi.fn();
    renderItem({ onSelect, children: 'Pick' });
    const row = rows()[0] as HTMLElement;
    expect(row).toHaveAttribute('tabindex', '0');
    await userEvent.click(row);
    fireEvent.keyUp(row, { key: ' ' });
    fireEvent.keyUp(row, { key: 'Enter' });
    fireEvent.keyUp(row, { key: 'a' });
    expect(onSelect).toHaveBeenCalledTimes(3);
  });

  it('ignores keys typed in a field inside the row', () => {
    const onSelect = vi.fn();
    renderItem({ onSelect, children: <input aria-label="Name" /> });
    const input = screen.getByRole('textbox', { name: 'Name' });
    fireEvent.keyUp(input, { key: ' ' });
    fireEvent.keyUp(input, { key: 'Enter' });
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('never calls onSelect on a disabled row, which has no tab stop', () => {
    const onSelect = vi.fn();
    renderItem({ onSelect, disabled: true, children: 'Off' });
    const row = rows()[0] as HTMLElement;
    expect(row).toHaveAttribute('aria-disabled', 'true');
    expect(row).not.toHaveAttribute('tabindex');
    fireEvent.click(row);
    fireEvent.keyUp(row, { key: ' ' });
    expect(onSelect).not.toHaveBeenCalled();
  });
});

describe('NucleonList.Divider', () => {
  afterEach(() => vi.restoreAllMocks());

  it('draws a solid line without a warning by default', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    renderNucleon(<List.Divider />);
    const wrapper = document.querySelector(`.${staticClass(DividerWrapper)}`);
    expect(wrapper?.querySelector('[role="separator"]')).toHaveClass(
      'ds-divider-solid',
    );
    expect(warn).not.toHaveBeenCalled();
  });

  it('warns once that a dashed line set by the caller is solid', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    renderNucleon(
      <List dashed dataSource={[['A'], ['B']]} renderItem={renderText} />,
    );
    expect(document.querySelector('[role="separator"]')).toHaveClass(
      'ds-divider-solid',
    );
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('[nucleon-compat] ds-list dashed'),
    );
  });
});
