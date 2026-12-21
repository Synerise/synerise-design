import { screen } from '@testing-library/react';
import React from 'react';

import { designCompatWarning } from '@synerise/ds-core';
import {
  checkDesignContract,
  declarationsFor,
  renderWithProvider,
} from '@synerise/ds-core/testing';

import Loader from '../../index';
import { mapLoaderLook } from '../NucleonLoader.map';

vi.mock('@synerise/ds-core', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@synerise/ds-core')>()),
  designCompatWarning: vi.fn(),
}));

const renderNucleon = (node: React.ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

describe('mapLoaderLook', () => {
  it.each([
    ['S', 'sm'],
    ['M', 'md'],
    ['L', 'lg'],
  ] as const)('maps size %s to %s', (size, spinnerSize) => {
    expect(mapLoaderLook({ size }).spinnerSize).toBe(spinnerSize);
  });

  it.each([
    ['small', 'base'],
    ['medium', 'lg'],
  ] as const)('maps fontSize %s to the %s text step', (fontSize, step) => {
    expect(mapLoaderLook({ fontSize }).headingSize).toBe(step);
  });

  it('drops a colour other than the grey default', () => {
    expect(mapLoaderLook({}).notes).toEqual([]);
    expect(mapLoaderLook({ color: 'blue' }).notes).toContainEqual(
      expect.objectContaining({ prop: 'color', change: 'dropped' }),
    );
  });
});

describe('Loader design contract', () => {
  // The legacy loader takes no ref and no rest props, so only the adapter is checked.
  it('keeps the DOM contract under design="nucleon"', () => {
    expect(
      checkDesignContract({
        name: 'loader',
        Component: Loader,
        props: { label: 'Loading data' },
        designs: ['nucleon'],
      }),
    ).toEqual([]);
  });
});

describe('Loader under design="nucleon"', () => {
  it('renders a named Nucleon spinner with the legacy classes', () => {
    const { container } = renderNucleon(<Loader size="L" />);
    const spinner = screen.getByRole('status', { name: 'Loading' });

    expect(spinner).toHaveClass('ds-loader-spinner');
    expect(spinner).toHaveAttribute('data-size', 'lg');
    expect(
      container.querySelector('.ds-loader > div > .ds-loader-spinner-wrapper'),
    ).toBeInTheDocument();
  });

  it('keeps the label visible and out of the accessible name', () => {
    renderNucleon(<Loader label="Fetching rows" />);

    expect(screen.getByText('Fetching rows')).toHaveClass('ds-loader-label');
    expect(screen.getByText('Fetching rows')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
  });

  it('keeps the heading and the formatted percent', () => {
    renderNucleon(
      <Loader
        text="Importing"
        label="Rows"
        percent={42}
        percentFormatter={(value) => `${value}%`}
      />,
    );

    expect(screen.getByText('Importing')).toHaveClass('ds-loader-header');
    expect(screen.getByText('42%')).toHaveClass('ds-loader-percent');
  });

  it('centres an absolute loader on its parent', () => {
    const { container } = renderNucleon(<Loader mode="absolute" />);
    const declarations = declarationsFor(container.querySelector('.ds-loader'));

    expect(declarations).toContain('position:absolute');
    expect(declarations).toContain('transform:translate(-50%,-50%)');
  });

  it('passes data-testid to the root', () => {
    renderNucleon(<Loader data-testid="page-loader" />);

    expect(screen.getByTestId('page-loader')).toHaveClass('ds-loader');
  });

  it('reports a dropped colour', () => {
    renderNucleon(<Loader color="blue" />);

    expect(designCompatWarning).toHaveBeenCalledWith(
      'ds-loader',
      'color',
      expect.any(String),
    );
  });
});
