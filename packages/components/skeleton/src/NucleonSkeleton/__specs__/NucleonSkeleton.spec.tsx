import { screen } from '@testing-library/react';
import React from 'react';

import { designCompatWarning } from '@synerise/ds-core';
import { renderWithProvider } from '@synerise/ds-core/testing';

import Skeleton, {
  CheckboxSkeleton,
  DropdownSkeleton,
  OrderedListSkeleton,
  SkeletonAvatar,
} from '../../index';
import { mapBar } from '../NucleonSkeleton.map';

vi.mock('@synerise/ds-core', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@synerise/ds-core')>()),
  designCompatWarning: vi.fn(),
}));

const renderNucleon = (node: React.ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

const bars = (container: Element) =>
  Array.from(container.querySelectorAll<HTMLElement>('.ds-skeleton'));

describe('mapBar', () => {
  it.each([
    [{ size: 'S' as const }, { shape: 'text' }],
    [{ size: 'M' as const }, { shape: 'text' }],
    [{}, { shape: 'text' }],
    [{ size: 'L' as const }, { shape: 'rect', height: 32 }],
    [{ size: 'S' as const, height: 48 }, { shape: 'rect', height: 48 }],
  ])('maps %o to %o', (props, bar) => {
    expect(mapBar(props)).toEqual(bar);
  });
});

describe('Skeleton under design="nucleon"', () => {
  // The legacy Skeleton has no ref, rest props or root class: the testid and className stay.
  it('keeps the test id and className on the container, a ds-skeleton class per bar', () => {
    renderNucleon(<Skeleton numberOfSkeletons={5} className="mine" />);
    const container = screen.getByTestId('ds-skeleton');

    expect(container).toHaveClass('mine');
    expect(bars(container)).toHaveLength(5);
    expect(bars(container)[0]).toHaveAttribute('data-slot', 'skeleton');
  });

  it('renders two text lines by default, the last one short', () => {
    renderNucleon(<Skeleton />);
    const [first, last] = bars(screen.getByTestId('ds-skeleton'));

    expect(first).toHaveAttribute('data-shape', 'text');
    expect(first.style.width).toBe('');
    expect(last.style.width).toBe('60%');
  });

  it('draws a large bar as a 32 px rect', () => {
    renderNucleon(<Skeleton size="L" numberOfSkeletons={1} />);
    const [bar] = bars(screen.getByTestId('ds-skeleton'));

    expect(bar).toHaveAttribute('data-shape', 'rect');
    expect(bar.style.height).toBe('32px');
  });

  it('reports the dropped width', () => {
    renderNucleon(<Skeleton width="L" />);

    expect(designCompatWarning).toHaveBeenCalledWith(
      'ds-skeleton',
      'width',
      expect.any(String),
    );
  });
});

describe('Skeleton parts under design="nucleon"', () => {
  it.each([
    ['circle', undefined, 'circle'],
    ['square', 'square' as const, 'rect'],
  ])('renders a %s avatar at its size', (_, shape, nucleonShape) => {
    const { container } = renderNucleon(
      <SkeletonAvatar size="L" shape={shape} />,
    );
    const avatar = container.querySelector<HTMLElement>('[data-slot="skeleton"]');

    expect(avatar).toHaveAttribute('data-shape', nucleonShape);
    expect(avatar?.style.width).toBe('84px');
  });

  it.each([
    ['OrderedListSkeleton', <OrderedListSkeleton key="o" />, 4],
    ['DropdownSkeleton', <DropdownSkeleton key="d" />, 3],
  ])('renders %s as full-width text lines', (_, element, count) => {
    const { container } = renderNucleon(element);

    expect(bars(container)).toHaveLength(count);
    expect(bars(container).every((bar) => bar.style.width === '')).toBe(true);
  });

  it('keeps the checkbox in CheckboxSkeleton', () => {
    const { container } = renderNucleon(<CheckboxSkeleton />);

    expect(screen.getByRole('checkbox')).toBeInTheDocument();
    expect(bars(container)).toHaveLength(2);
  });
});
