import { screen } from '@testing-library/react';
import React from 'react';

import { designCompatWarning } from '@synerise/ds-core';
import {
  checkDesignContract,
  renderWithProvider,
} from '@synerise/ds-core/testing';

import Divider from '../../index';

vi.mock('@synerise/ds-core', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@synerise/ds-core')>()),
  designCompatWarning: vi.fn(),
}));

const renderNucleon = (node: React.ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

describe('Divider design contract', () => {
  // The legacy divider has no ref and no root class, so only the adapter is checked.
  it.each([
    ['a line', {}],
    ['a labelled line', { labelBelow: 'Section' }],
    ['a label alone', { labelAbove: 'Section', hiddenLine: true }],
  ])('keeps the DOM contract for %s', (_, props) => {
    expect(
      checkDesignContract({
        name: 'divider',
        Component: Divider,
        props,
        designs: ['nucleon'],
      }),
    ).toEqual([]);
  });
});

describe('Divider under design="nucleon"', () => {
  it('renders a Nucleon separator with the legacy classes', () => {
    const { container } = renderNucleon(
      <Divider dashed withSideMargin className="mine" />,
    );
    const line = container.querySelector('[data-slot="separator"]');

    expect(line).toHaveClass(
      'ds-divider',
      'ds-divider-line',
      'ds-divider-horizontal',
      'ds-divider-dashed',
      'mine',
    );
    expect(line).toHaveAttribute('role', 'separator');
    expect(line).toHaveAttribute('data-inset', 'sm');
    expect(line).toHaveAttribute('data-tone', 'default');
  });

  it('keeps the margins as the call site set them', () => {
    const { container } = renderNucleon(
      <Divider marginTop={10} marginBottom={5} />,
    );
    const line = container.querySelector<HTMLElement>('.ds-divider');

    expect(line?.style.marginTop).toBe('10px');
    expect(line?.style.marginBottom).toBe('5px');
  });

  it('renders a vertical separator', () => {
    const { container } = renderNucleon(<Divider type="vertical" />);

    expect(container.querySelector('.ds-divider')).toHaveAttribute(
      'data-orientation',
      'vertical',
    );
  });

  it('keeps a label as an h6 group label with a dotted rule', () => {
    const { container } = renderNucleon(<Divider labelBelow="Section" dashed />);
    const label = screen.getByRole('heading', { level: 6, name: 'Section' });

    expect(label).toHaveAttribute('data-slot', 'group-label');
    expect(label).toHaveAttribute('data-rule');
    expect(label).toHaveClass('ds-divider-line');
    expect(
      container.querySelector('[data-slot="separator"]'),
    ).not.toBeInTheDocument();
  });

  it('keeps both labels', () => {
    renderNucleon(<Divider labelAbove="Above" labelBelow="Below" />);

    expect(screen.getAllByRole('heading', { level: 6 })).toHaveLength(2);
  });

  it('renders a label alone without a rule or a line class', () => {
    renderNucleon(<Divider labelAbove="Section" hiddenLine />);
    const label = screen.getByRole('heading', { level: 6, name: 'Section' });

    expect(label).not.toHaveAttribute('data-rule');
    expect(label).not.toHaveClass('ds-divider-line');
  });

  it('renders nothing for a hidden line without a label', () => {
    const { container } = renderNucleon(<Divider hiddenLine />);

    expect(container).toBeEmptyDOMElement();
  });

  it('reports a dashed line without a label', () => {
    renderNucleon(<Divider dashed />);

    expect(designCompatWarning).toHaveBeenCalledWith(
      'ds-divider',
      'dashed',
      expect.any(String),
    );
  });
});
