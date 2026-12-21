import { screen } from '@testing-library/react';
import React from 'react';

import { designCompatWarning } from '@synerise/ds-core';
import {
  checkDesignContract,
  renderWithProvider,
} from '@synerise/ds-core/testing';

import Button from '@synerise/ds-button';

import Badge, { BadgeWithLabel } from '../../index';
import { mapBadgeLook, mapBadgeTone, toCountNumber } from '../NucleonBadge.map';

vi.mock('@synerise/ds-core', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@synerise/ds-core')>()),
  designCompatWarning: vi.fn(),
}));

const renderNucleon = (node: React.ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

const nucleonBadge = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('[data-slot="badge"]');

beforeEach(() => {
  vi.mocked(designCompatWarning).mockClear();
});

describe('mapBadgeTone', () => {
  it.each([
    ['active', 'success'],
    ['inactive', 'neutral'],
    ['blocked', 'destructive'],
    ['processing', 'info'],
    ['warning', 'warning'],
    ['success', 'success'],
    ['error', 'destructive'],
    ['info', 'info'],
    ['unknown', 'neutral'],
    [undefined, 'destructive'],
  ])('maps status %s to tone %s', (status, tone) => {
    expect(mapBadgeTone(status)).toBe(tone);
  });
});

describe('toCountNumber', () => {
  it.each([
    [5, 5],
    ['12', 12],
    [' 7 ', 7],
    ['new', null],
  ])('reads %s as %s', (count, expected) => {
    expect(toCountNumber(count)).toBe(expected);
  });

  it('reads an element as no number', () => {
    expect(toCountNumber(<span>5</span>)).toBeNull();
  });
});

describe('mapBadgeLook', () => {
  it('turns a status into a dot and a count into a count', () => {
    expect(mapBadgeLook({ status: 'active' })).toMatchObject({
      kind: 'dot',
      tone: 'success',
    });
    expect(mapBadgeLook({ count: 3, status: 'blocked' })).toMatchObject({
      kind: 'count',
      tone: 'destructive',
      count: 3,
      max: 99,
    });
  });

  it('shows nothing for a zero count', () => {
    expect(mapBadgeLook({ count: 0 }).kind).toBeNull();
    expect(mapBadgeLook({ count: '0' }).kind).toBeNull();
  });

  it('lets dot win over a count, as the legacy badge does', () => {
    expect(mapBadgeLook({ count: 3, dot: true }).kind).toBe('dot');
  });

  it('maps overflowCount to max', () => {
    expect(mapBadgeLook({ count: 120, overflowCount: 50 }).max).toBe(50);
  });

  it.each([
    ['a customColor', 'customColor', () => ({ customColor: 'blue' })],
    ['a word count', 'count', () => ({ count: 'new' })],
    ['an element count', 'count', () => ({ count: <span>!</span> })],
  ])('hands %s to the legacy badge', (_, prop, legacy) => {
    const look = mapBadgeLook(legacy());
    expect(look.useLegacy).toBe(true);
    expect(look.notes).toContainEqual(expect.objectContaining({ prop }));
  });

  it('notes flag, pulsing and an outline count as dropped or changed', () => {
    expect(
      mapBadgeLook({ status: 'active', flag: true, pulsing: true }).notes.map(
        (note) => note.prop,
      ),
    ).toEqual(['flag', 'pulsing']);
    expect(mapBadgeLook({ count: 2, variant: 'outline' }).notes).toEqual([
      expect.objectContaining({ prop: 'variant', change: 'changed' }),
    ]);
    expect(mapBadgeLook({ count: 2, variant: 'solid-ring' }).notes).toEqual(
      [],
    );
  });
});

describe('Badge design contract', () => {
  // The legacy badge takes no ref, and puts style on the dot or count rather than the root
  // (call sites hide the badge that way), so the adapter keeps that and is checked without it.
  it('keeps the DOM contract under design="nucleon"', () => {
    expect(
      checkDesignContract({
        name: 'badge',
        Component: Badge,
        props: { count: 3 },
        designs: ['nucleon'],
      }).filter((violation) => !violation.includes('style does not reach')),
    ).toEqual([]);
  });
});

describe('Badge under design="nucleon"', () => {
  it('renders a standalone status dot with the legacy classes', () => {
    const { container } = renderNucleon(
      <Badge status="active" data-testid="presence" />,
    );
    const root = screen.getByTestId('presence');
    const dot = nucleonBadge(container);

    expect(root).toHaveClass('ds-badge', 'ds-badge-not-a-wrapper');
    expect(dot).toHaveAttribute('data-kind', 'dot');
    expect(dot).toHaveAttribute('data-tone', 'success');
    expect(dot).not.toHaveAttribute('data-overlay');
    expect(dot).toHaveClass(
      'ds-badge-dot',
      'ds-badge-status-dot',
      'ds-badge-status-active',
    );
  });

  it('overlays the children and keeps the dot as their next sibling', () => {
    const { container } = renderNucleon(
      <Badge status="warning">
        <span className="anchor">A</span>
      </Badge>,
    );
    const root = container.querySelector('.ds-badge');
    const dot = nucleonBadge(container);

    expect(root).not.toHaveClass('ds-badge-not-a-wrapper');
    expect(dot).toHaveAttribute('data-overlay');
    expect(container.querySelector('.anchor ~ .ds-badge-dot')).toBe(dot);
  });

  it('renders a count that stops at overflowCount and is read inline', () => {
    const { container } = renderNucleon(
      <Badge count={120} overflowCount={99} />,
    );
    const count = nucleonBadge(container);

    expect(count).toHaveClass('ds-badge-scroll-number', 'ds-badge-count');
    expect(count).toHaveAttribute('data-kind', 'count');
    expect(count).toHaveAttribute('data-tone', 'destructive');
    expect(count).toHaveAttribute('aria-hidden', 'false');
    expect(count).toHaveAttribute('title', '120');
    expect(count).toHaveTextContent('99+');
  });

  it('puts style on the dot, so a call site can hide it and keep the children', () => {
    const { container } = renderNucleon(
      <Badge status="processing" style={{ display: 'none' }}>
        <span className="anchor">A</span>
      </Badge>,
    );

    expect(nucleonBadge(container)).toHaveStyle({ display: 'none' });
    expect(container.querySelector('.ds-badge')).not.toHaveStyle({
      display: 'none',
    });
  });

  it('applies offset as a translate only around children', () => {
    const { container, rerender } = renderNucleon(
      <Badge status="active" offset={[-5, '8px']}>
        <span>A</span>
      </Badge>,
    );
    expect(nucleonBadge(container)?.style.transform).toBe(
      'translate(-5px, 8px)',
    );

    rerender(<Badge status="active" offset={[-5, 8]} />);
    expect(nucleonBadge(container)?.style.transform).toBe('');
  });

  it('forwards the ref to the wrapper', () => {
    const ref = React.createRef<HTMLSpanElement>();
    renderNucleon(<Badge ref={ref} dot />);

    expect(ref.current).toHaveClass('ds-badge');
  });

  it('warns once about flag and pulsing and still renders the dot', () => {
    const { container } = renderNucleon(<Badge status="active" flag pulsing />);

    expect(nucleonBadge(container)).toHaveAttribute('data-kind', 'dot');
    expect(designCompatWarning).toHaveBeenCalledWith(
      'ds-badge',
      'flag',
      expect.any(String),
    );
    expect(designCompatWarning).toHaveBeenCalledWith(
      'ds-badge',
      'pulsing',
      expect.any(String),
    );
  });

  it('falls back to the legacy badge for a customColor', () => {
    const { container } = renderNucleon(
      <Badge status="active" customColor="blue" />,
    );

    expect(nucleonBadge(container)).toBeNull();
    expect(container.querySelector('sup.ds-badge-dot')).toBeInTheDocument();
    expect(designCompatWarning).toHaveBeenCalledWith(
      'ds-badge',
      'customColor',
      expect.any(String),
    );
  });

  // A ds-button shows which design a part of the fallback renders in.
  describe('legacy fallback', () => {
    const nucleonButton = () => screen.getByRole('button', { name: 'Go' });

    it('renders the badge itself legacy and its children in the outer design', () => {
      const { container } = renderNucleon(
        <Badge customColor="blue" status="active">
          <Button>Go</Button>
        </Badge>,
      );
      const root = container.firstElementChild;

      expect(root?.querySelector(':scope > sup.ds-badge-dot')).toBeInTheDocument();
      expect(nucleonBadge(container)).toBeNull();
      expect(nucleonButton()).toHaveAttribute('data-slot', 'button');
    });

    it('renders a node count in the outer design', () => {
      const { container } = renderNucleon(<Badge count={<Button>Go</Button>} />);

      expect(
        container.querySelector('.ds-badge-scroll-number-custom-component'),
      ).toContainElement(nucleonButton());
      expect(nucleonButton()).toHaveAttribute('data-slot', 'button');
    });

    it('renders a BadgeWithLabel label in the outer design', () => {
      const { container } = renderNucleon(
        <BadgeWithLabel customColor="green" status="active">
          <Button>Go</Button>
        </BadgeWithLabel>,
      );

      expect(container.querySelector('sup.ds-badge-dot')).toBeInTheDocument();
      expect(nucleonBadge(container)).toBeNull();
      expect(nucleonButton()).toHaveAttribute('data-slot', 'button');
    });

    it('keeps the legacy look for a plain word count', () => {
      const { container } = renderNucleon(<Badge count="new" />);

      expect(nucleonBadge(container)).toBeNull();
      expect(container.querySelector('.ds-badge-count')).toHaveTextContent('new');
    });
  });

  it('leaves the ref null when the legacy badge renders', () => {
    const badgeRef = React.createRef<HTMLSpanElement>();
    const labelRef = React.createRef<HTMLSpanElement>();
    renderNucleon(
      <>
        <Badge ref={badgeRef} count="new" />
        <BadgeWithLabel ref={labelRef} customColor="green">
          Path 1
        </BadgeWithLabel>
      </>,
    );

    expect(badgeRef.current).toBeNull();
    expect(labelRef.current).toBeNull();
  });

  it('renders text as a Nucleon dot with the label beside it', () => {
    const { container } = renderNucleon(
      <Badge
        status="warning"
        text="Needs review"
        className="note"
        style={{ marginBottom: 12 }}
      />,
    );
    const row = container.querySelector<HTMLElement>('.note');

    expect(row).toHaveStyle({ marginBottom: '12px' });
    expect(row?.querySelector('[data-slot="badge"]')).toHaveAttribute(
      'data-tone',
      'warning',
    );
    expect(screen.getByText('Needs review')).toBeInTheDocument();
  });

  it('renders BadgeWithLabel the same way, and the legacy one for a customColor', () => {
    const { container, rerender } = renderNucleon(
      <BadgeWithLabel status="blocked">Failed</BadgeWithLabel>,
    );
    expect(nucleonBadge(container)).toHaveAttribute('data-tone', 'destructive');

    rerender(<BadgeWithLabel customColor="green">Path 1</BadgeWithLabel>);
    expect(nucleonBadge(container)).toBeNull();
    expect(screen.getByText('Path 1')).toBeInTheDocument();
  });
});
