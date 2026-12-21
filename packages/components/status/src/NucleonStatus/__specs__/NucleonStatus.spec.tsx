import { fireEvent, screen } from '@testing-library/react';
import React from 'react';

import { designCompatWarning } from '@synerise/ds-core';
import {
  checkDesignContract,
  renderWithProvider,
} from '@synerise/ds-core/testing';

import Status from '../../index';
import { mapStatusLook, mapStatusTone } from '../NucleonStatus.map';

vi.mock('@synerise/ds-core', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@synerise/ds-core')>()),
  designCompatWarning: vi.fn(),
}));

const renderNucleon = (node: React.ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

beforeEach(() => {
  vi.mocked(designCompatWarning).mockClear();
});

describe('mapStatusTone', () => {
  it.each([
    ['primary', 'info'],
    ['info', 'info'],
    ['success', 'success'],
    ['warning', 'warning'],
    ['danger', 'destructive'],
    ['default', 'neutral'],
    ['disabled', 'neutral'],
    ['unknown', 'neutral'],
  ])('maps type %s to tone %s', (type, tone) => {
    expect(mapStatusTone(type)).toBe(tone);
  });
});

describe('mapStatusLook', () => {
  it('defaults to primary, as the legacy status does', () => {
    expect(mapStatusLook({})).toEqual({
      tone: 'info',
      useLegacy: false,
      notes: [],
    });
  });

  it('hands type="custom" to the legacy status', () => {
    expect(mapStatusLook({ type: 'custom', color: 'red' })).toMatchObject({
      useLegacy: true,
      notes: [expect.objectContaining({ prop: 'type' })],
    });
  });

  it('drops dashed', () => {
    expect(mapStatusLook({ type: 'success', dashed: true }).notes).toEqual([
      expect.objectContaining({ prop: 'dashed', change: 'dropped' }),
    ]);
  });
});

describe('Status design contract', () => {
  it('keeps the DOM contract in both designs', () => {
    expect(
      checkDesignContract({
        name: 'status',
        Component: Status,
        props: { label: 'Active', type: 'success' },
      }),
    ).toEqual([]);
  });
});

describe('Status under design="nucleon"', () => {
  it('renders the small outline tag in the mapped tone', () => {
    renderNucleon(<Status label="Failed" type="danger" />);
    const tag = screen.getByText('Failed').closest('[data-slot="tag"]');

    expect(tag).toHaveClass('ds-status');
    expect(tag).toHaveAttribute('data-size', 'sm');
    expect(tag).toHaveAttribute('data-variant', 'outline');
    expect(tag).toHaveAttribute('data-tone', 'destructive');
  });

  it('keeps the legacy ds-tag class and tag test id on the root', () => {
    const { rerender } = renderNucleon(<Status label="Active" type="success" />);
    const tag = screen.getByTestId('tag');

    expect(tag).toHaveClass('ds-tag', 'ds-status');
    expect(tag).toHaveTextContent('Active');

    rerender(<Status label="Active" type="success" data-testid="own-id" />);
    expect(screen.getByTestId('own-id')).toHaveClass('ds-tag', 'ds-status');
    expect(screen.queryByTestId('tag')).toBeNull();
  });

  it('renders a button when it takes a click', () => {
    const onClick = vi.fn();
    renderNucleon(<Status label="Draft" type="default" onClick={onClick} />);
    const button = screen.getByRole('button', { name: 'Draft' });

    fireEvent.click(button);
    expect(button).toHaveClass('ds-status');
    expect(button).toHaveAttribute('type', 'button');
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('warns about dashed and still renders the tag', () => {
    renderNucleon(<Status label="Automation" type="success" dashed />);

    expect(
      screen.getByText('Automation').closest('[data-slot="tag"]'),
    ).toHaveAttribute('data-tone', 'success');
    expect(designCompatWarning).toHaveBeenCalledWith(
      'ds-status',
      'dashed',
      expect.any(String),
    );
  });

  it('falls back to the legacy status for type="custom"', () => {
    const { container } = renderNucleon(
      <Status label="Custom" type="custom" color="#ff5733" />,
    );

    expect(container.querySelector('[data-slot="tag"]')).toBeNull();
    expect(container.querySelector('.ds-status')).toHaveTextContent('Custom');
  });

  it('renders the whole legacy status in the fallback, its ds-tag included', () => {
    const { container } = renderNucleon(
      <Status label="Custom" type="custom" color="#ff5733" />,
    );

    // The legacy status is a ds-tag Tag: outside the legacy scope it would be Nucleon's.
    const root = container.querySelector('.ds-status');
    expect(root?.tagName).toBe('DIV');
    expect(root).toHaveClass('ds-tag');
    expect(container.querySelector('[data-slot]')).toBeNull();
  });

  it('keeps type off the DOM in the fallback', () => {
    const { container } = renderNucleon(
      <Status label="Custom" type="custom" color="#ff5733" />,
    );

    expect(container.querySelector('.ds-status')).not.toHaveAttribute('type');
  });
});
