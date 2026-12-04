import React from 'react';

import { renderWithProvider } from '@synerise/ds-core/testing';

import Description from '../Description';
import { type DescriptionRowProps } from '../Row/DescriptionRow.types';
import { DescriptionRow } from '../index';
import { screen } from '@testing-library/react';

const DESCRIPTION = (
  props?: Omit<DescriptionRowProps, 'label' | 'value' | 'intl'>,
) => (
  <Description type="inline">
    <DescriptionRow label="Name" value="John Kowalski" {...props} />
  </Description>
);

describe('Description component', () => {
  it('should render label and value', () => {
    const { getByText } = renderWithProvider(<DESCRIPTION />);
    expect(getByText('Name')).toBeTruthy();
    expect(getByText('John Kowalski')).toBeTruthy();
  });

  it('should render prefix and value', () => {
    const { getByText } = renderWithProvider(<DESCRIPTION prefixEl="Prefix" />);
    expect(getByText('Name')).toBeTruthy();
    expect(getByText('John Kowalski')).toBeTruthy();
    expect(getByText('Prefix')).toBeTruthy();
  });

  it('should render suffix and value', () => {
    const { getByText } = renderWithProvider(<DESCRIPTION suffixEl="Suffix" />);
    expect(getByText('Name')).toBeTruthy();
    expect(getByText('John Kowalski')).toBeTruthy();
    expect(getByText('Suffix')).toBeTruthy();
  });

  it('should render with star icon', () => {
    const { getByText, container } = renderWithProvider(
      <DESCRIPTION starType="active" />,
    );
    expect(getByText('Name')).toBeTruthy();
    expect(getByText('John Kowalski')).toBeTruthy();
    expect(container.querySelector('.ds-description-star')).toBeTruthy();
  });

  it('should render with copy icon', () => {
    const { getByText } = renderWithProvider(
      <DESCRIPTION copyValue="active" />,
    );
    expect(getByText('Name')).toBeTruthy();
    expect(getByText('John Kowalski')).toBeTruthy();
    expect(screen.getByTestId('ds-copy-icon')).toBeTruthy();
  });

  it.each([
    ['50-50', '50% 50%'],
    ['40-60', '40% 60%'],
    ['25-75', '25% 75%'],
  ] as const)('should split table columns %s', (ratio, columns) => {
    const { container } = renderWithProvider(
      <Description type="table" ratio={ratio}>
        <DescriptionRow label="Name" value="John Kowalski" />
      </Description>,
    );
    const row = container.querySelector('.ds-description > *');
    expect(row).toBeTruthy();
    expect(getComputedStyle(row as Element).gridTemplateColumns).toBe(columns);
  });
});
