import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { FormattedMessage } from 'react-intl';

import { renderWithProvider } from '@synerise/ds-core/testing';
import Icon, { UserM } from '@synerise/ds-icon';

import Description, { DescriptionRow } from '../../index';
import { RowValue, ValueWrapper } from '../../Row/DescriptionRow.styles';
import { MAPPING, toListLayout } from '../NucleonDescription.map';

const renderNucleon = (node: React.ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

/** The tooltip a copy button shows on hover: its label. */
const copyLabel = async (value: string) => {
  await userEvent.hover(screen.getByRole('button', { name: value }));
  return (await screen.findByRole('tooltip')).textContent;
};

const lists = (container: HTMLElement) =>
  container.querySelectorAll('[data-slot="property-list"]');

/** An app component that returns a DescriptionRow, as consumers write them. */
const AppRow = ({ label }: { label: string }) => (
  <DescriptionRow label={label} value="From an app row" />
);

describe('toListLayout', () => {
  it.each([
    ['table', 'table'],
    ['inline', 'inline'],
    ['corner', 'between'],
    ['numbered-list', 'inline'],
  ] as const)('maps type %s to variant %s', (type, variant) => {
    expect(toListLayout(type, '50-50', false).variant).toBe(variant);
  });

  it('keeps 50-50 and 25-75 and draws 40-60 as a 2fr 3fr grid on a table', () => {
    expect(toListLayout('table', '25-75', false)).toEqual({
      variant: 'table',
      ratio: '25-75',
      size: 'md',
    });
    expect(toListLayout('table', '40-60', false)).toEqual({
      variant: 'table',
      ratio: '50-50',
      size: 'md',
      style: { gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 3fr)' },
    });
    expect(toListLayout('inline', '40-60', false).style).toBeUndefined();
  });

  it('uses the small size for a single row', () => {
    expect(toListLayout('table', '50-50', true).size).toBe('sm');
  });

  it('documents every legacy prop', () => {
    expect(Object.keys(MAPPING.DescriptionRow)).toEqual([
      'label',
      'labelIcon',
      'value',
      'prefixEl',
      'suffixEl',
      'copyValue',
      'texts',
      'starType',
    ]);
  });
});

describe('Description under design="nucleon"', () => {
  it('renders DescriptionRow children as one PropertyList with the legacy root classes', () => {
    const { container } = renderNucleon(
      <Description type="corner">
        <DescriptionRow label="Created:" value="Today" />
        <>
          <DescriptionRow label="Author:" value="Jan" />
          {false}
        </>
        {[<DescriptionRow key="id" label="ID:" value="42" />]}
      </Description>,
    );
    const [list] = lists(container);
    expect(lists(container)).toHaveLength(1);
    expect(list.tagName).toBe('DL');
    expect(list).toHaveClass('ds-description');
    expect(list).not.toHaveClass('single-row');
    expect(list).toHaveAttribute('data-variant', 'between');
    expect(list).toHaveAttribute('data-size', 'md');
    expect(list.querySelectorAll('[data-slot="property-list-row"]')).toHaveLength(3);
  });

  it('marks a lone row single-row and small', () => {
    const { container } = renderNucleon(
      <Description>
        <DescriptionRow label="Folder:" value="Root" />
      </Description>,
    );
    const [list] = lists(container);
    expect(list).toHaveClass('ds-description', 'single-row');
    expect(list).toHaveAttribute('data-size', 'sm');
    expect(list).toHaveAttribute('data-variant', 'table');
    expect(list).toHaveAttribute('data-ratio', '50-50');
  });

  it('keeps a 40-60 table split on the grid', () => {
    const { container } = renderNucleon(
      <Description type="table" ratio="40-60">
        <DescriptionRow label="A" value="1" />
        <DescriptionRow label="B" value="2" />
      </Description>,
    );
    expect(lists(container)[0]).toHaveStyle({
      gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 3fr)',
    });
  });

  it('keeps the legacy class hooks on the row parts', () => {
    const { container } = renderNucleon(
      <Description type="inline">
        <DescriptionRow label="Author:" value="Jan" prefixEl="P" suffixEl="S" />
        <DescriptionRow label="Empty:" value="" />
      </Description>,
    );
    expect(container.querySelector('dt .ds-description-label')).toHaveTextContent('Author:');
    expect(container.querySelector('dd .ds-description-value')).toHaveTextContent('Jan');
    expect(container.querySelector('.ds-description-prefix')).toHaveTextContent('P');
    expect(container.querySelector('.ds-description-suffix')).toHaveTextContent('S');
    expect(container.querySelectorAll('.ds-description-value')).toHaveLength(1);
    expect(screen.getByText('–')).toBeInTheDocument();
  });

  it.each([
    [
      'one list',
      <Description key="list">
        <DescriptionRow label="A" value="Right" />
        <DescriptionRow label="B" value="2" />
      </Description>,
    ],
    [
      'a list per row',
      <Description key="rows">
        <AppRow label="A" />
        <DescriptionRow label="B" value="Right" />
      </Description>,
    ],
  ])('puts the ValueWrapper and RowValue static classes on the value span (%s)', (_path, node) => {
    renderNucleon(node);
    const value = screen.getByText('Right');
    expect(value).toHaveClass(
      'ds-description-value',
      String(ValueWrapper).slice(1),
      String(RowValue).slice(1),
    );
    expect([...document.querySelectorAll(`${ValueWrapper}`)]).toContain(value);
  });

  it('turns a legacy Icon into the row icon and keeps any other node before the label', () => {
    const { container } = renderNucleon(
      <Description type="inline">
        <DescriptionRow label="User:" labelIcon={<Icon component={<UserM />} />} value="Jan" />
        <DescriptionRow label="Other:" labelIcon={<b>!</b>} value="x" />
      </Description>,
    );
    const [first, second] = container.querySelectorAll('dt');
    expect(first.querySelector('[data-slot="icon"] svg')).toBeInTheDocument();
    expect(first.querySelector('.ds-description-label')).toHaveTextContent('User:');
    expect(second.querySelector('.ds-description-label')).toHaveTextContent('!Other:');
  });

  it('maps starType to the star', () => {
    const { container } = renderNucleon(
      <Description>
        <DescriptionRow label="A" value="1" starType="active" />
        <DescriptionRow label="B" value="2" starType="inactive" />
        <DescriptionRow label="C" value="3" />
      </Description>,
    );
    expect(container.querySelectorAll('[data-slot="property-list-star"]')).toHaveLength(2);
  });

  it('makes a copyValue row a copy button labelled in the DS words', async () => {
    renderNucleon(
      <Description>
        <DescriptionRow label="ID:" value="42" copyValue="42" />
        <DescriptionRow label="Name:" value="Jan" />
      </Description>,
    );
    expect(await copyLabel('42')).toBe('Copy value');
  });

  it('labels the copy button with the row texts', async () => {
    renderNucleon(
      <Description>
          <DescriptionRow
            label="Key:"
            value="abc"
            copyValue="abc"
            texts={{ copyTooltip: 'Copy key', copiedTooltip: 'Key copied' }}
          />
          <DescriptionRow label="Other:" value="x" />
      </Description>,
    );
    expect(await copyLabel('abc')).toBe('Copy key');
  });

  it('gives rows inside app components a PropertyList each, with the list layout', () => {
    const { container } = renderNucleon(
      <Description type="table" ratio="25-75">
        <DescriptionRow label="Direct:" value="1" />
        <AppRow label="Wrapped:" />
      </Description>,
    );
    const root = container.firstElementChild as HTMLElement;
    expect(root.tagName).toBe('DIV');
    expect(root).toHaveClass('ds-description');
    const rowLists = lists(container);
    expect(rowLists).toHaveLength(2);
    for (const list of rowLists) {
      expect(list).toHaveAttribute('data-variant', 'table');
      expect(list).toHaveAttribute('data-ratio', '25-75');
      expect(list).toHaveAttribute('data-size', 'md');
    }
    expect(within(rowLists[1] as HTMLElement).getByText('From an app row')).toBeInTheDocument();
  });

  it('gives rows with different copy texts a list each, so each keeps its own labels', async () => {
    const { container } = renderNucleon(
      <Description>
        <DescriptionRow label="A" value="1" copyValue="1" texts={{ copyTooltip: 'Copy A' }} />
        <DescriptionRow label="B" value="2" copyValue="2" texts={{ copyTooltip: 'Copy B' }} />
      </Description>,
    );
    expect(lists(container)).toHaveLength(2);
    expect(await copyLabel('2')).toBe('Copy B');
  });

  it('renders a child that is not a row as it is', () => {
    renderNucleon(
      <Description>
        <FormattedMessage id="SOME.NOTE" defaultMessage="A note" />
      </Description>,
    );
    expect(screen.getByText('A note')).toBeInTheDocument();
  });

  it('renders a DescriptionRow on its own as a table row', () => {
    const { container } = renderNucleon(<DescriptionRow label="Solo:" value="1" />);
    expect(lists(container)[0]).toHaveAttribute('data-variant', 'table');
  });
});

describe('Description under the legacy design', () => {
  it('renders no PropertyList', () => {
    const { container } = renderWithProvider(
      <Description>
        <DescriptionRow label="A" value="1" />
        <DescriptionRow label="B" value="2" />
      </Description>,
    );
    expect(lists(container)).toHaveLength(0);
    expect(container.querySelector('.ds-description')).toBeInTheDocument();
  });
});
