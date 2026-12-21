import { fireEvent, screen } from '@testing-library/react';
import React, { createRef, type RefObject, useEffect } from 'react';

import { designCompatWarning } from '@synerise/ds-core';
import { declarationsFor, renderWithProvider } from '@synerise/ds-core/testing';

import Scrollbar from '../../index';
import {
  isAtYEnd,
  MAPPING,
  scrollbarAxes,
  toCssLength,
} from '../NucleonScrollbar.map';

vi.mock('@synerise/ds-core', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@synerise/ds-core')>()),
  designCompatWarning: vi.fn(),
}));

const renderNucleon = (node: React.ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

const root = (container: HTMLElement) =>
  container.querySelector<HTMLElement>('.ds-scrollbar');
const viewport = (container: HTMLElement) =>
  container.querySelector<HTMLElement>(
    '[data-slot="scroll-area-viewport"]',
  ) as HTMLElement;

/** jsdom lays nothing out: give the viewport the geometry of a scrolled box. */
const scrollTo = (
  element: HTMLElement,
  { scrollTop, clientHeight = 100, scrollHeight = 300 }: Record<string, number>,
) => {
  Object.defineProperty(element, 'clientHeight', {
    configurable: true,
    value: clientHeight,
  });
  Object.defineProperty(element, 'scrollHeight', {
    configurable: true,
    value: scrollHeight,
  });
  element.scrollTop = scrollTop;
  fireEvent.scroll(element);
};

beforeEach(() => {
  vi.mocked(designCompatWarning).mockClear();
});

describe('NucleonScrollbar map', () => {
  it.each([
    [undefined, 'both', []],
    [{ suppressScrollX: true }, 'vertical', []],
    [{ suppressScrollY: true }, 'horizontal', []],
    [{ suppressScrollX: true, suppressScrollY: true }, 'both', []],
    [{ wheelPropagation: false }, 'both', []],
    [
      { minScrollbarLength: 20, swipeEasing: true, wheelSpeed: undefined },
      'both',
      ['minScrollbarLength', 'swipeEasing'],
    ],
  ])('scrollbarAxes(%o) → %s, dropping %o', (options, bars, dropped) => {
    expect(scrollbarAxes(options)).toEqual({ bars, dropped });
  });

  it.each([
    [120, '120px'],
    ['100vh', '100vh'],
    [undefined, undefined],
  ])('toCssLength(%o) → %o', (value, length) => {
    expect(toCssLength(value)).toBe(length);
  });

  it.each([
    [{ scrollTop: 200, clientHeight: 100, scrollHeight: 300 }, true],
    [{ scrollTop: 199.5, clientHeight: 100, scrollHeight: 300 }, true],
    [{ scrollTop: 150, clientHeight: 100, scrollHeight: 300 }, false],
    [{ scrollTop: 0, clientHeight: 100, scrollHeight: 100 }, false],
  ])('isAtYEnd(%o) → %s', (geometry, atEnd) => {
    expect(isAtYEnd(geometry)).toBe(atEnd);
  });

  it('documents every legacy prop', () => {
    const documented = MAPPING.map((row) => row.was).join(' ');
    for (const prop of [
      'maxHeight',
      'onScroll',
      'onYReachEnd',
      'fetchData',
      'hasMore',
      'loading',
      'absolute',
      'largeSize',
      'confineScroll',
      'overscrollBehavior',
      'scrollbarOptions',
      'withDnd',
      'ref',
    ]) {
      expect(documented).toContain(prop);
    }
  });
});

describe('NucleonScrollbar', () => {
  it('renders a Nucleon ScrollArea with the ds-scrollbar root class', () => {
    const { container } = renderNucleon(
      <Scrollbar className="custom" data-testid="list-scroll">
        content
      </Scrollbar>,
    );

    const box = root(container);
    expect(box).toHaveAttribute('data-slot', 'scroll-area');
    expect(box).toHaveClass('ds-scrollbar', 'custom');
    expect(screen.getByTestId('list-scroll')).toBe(box);
    expect(container.querySelector('.ps')).toBeNull();
  });

  it('keeps the legacy scroll-node classes on the viewport', () => {
    const { container } = renderNucleon(<Scrollbar>content</Scrollbar>);

    expect(viewport(container)).toHaveClass(
      'ds-scrollbar-viewport',
      'scrollbar-container',
      'perfect-scrollbar-wrapper',
    );
  });

  it('forwards the ref to the viewport, the element that scrolls', () => {
    const ref = createRef<HTMLElement>();
    const { container } = renderNucleon(
      <Scrollbar ref={ref}>content</Scrollbar>,
    );

    expect(ref.current).toBe(viewport(container));
  });

  it('calls a callback ref with the viewport, and with null on unmount', () => {
    const ref = vi.fn();
    const { container, unmount } = renderNucleon(
      <Scrollbar ref={ref}>content</Scrollbar>,
    );

    expect(ref).toHaveBeenLastCalledWith(viewport(container));
    unmount();
    expect(ref).toHaveBeenLastCalledWith(null);
  });

  it('has the ref set before a child reads it in its own effect', () => {
    const seen: (HTMLElement | null)[] = [];
    const Reader = ({ scrollRef }: { scrollRef: RefObject<HTMLElement> }) => {
      useEffect(() => {
        seen.push(scrollRef.current);
      }, [scrollRef]);
      return null;
    };
    const ref = createRef<HTMLElement>();
    const { container } = renderNucleon(
      <Scrollbar ref={ref}>
        <Reader scrollRef={ref} />
      </Scrollbar>,
    );

    expect(seen).toEqual([viewport(container)]);
  });

  it('keeps the same root and viewport across a re-render', () => {
    const { container, rerender } = renderNucleon(
      <Scrollbar maxHeight={100}>content</Scrollbar>,
    );
    const box = root(container);
    const scroller = viewport(container);

    rerender(<Scrollbar maxHeight={200}>content</Scrollbar>);

    expect(root(container)).toBe(box);
    expect(viewport(container)).toBe(scroller);
  });

  it('renders the content in the virtual-scrollbar div with classes and style', () => {
    const { container } = renderNucleon(
      <Scrollbar classes="list-body" style={{ padding: 8 }}>
        <span>item</span>
      </Scrollbar>,
    );

    const content = screen.getByTestId('virtual-scrollbar');
    expect(content).toHaveClass('list-body');
    expect(content).toHaveStyle({ padding: '8px' });
    expect(content).toContainElement(screen.getByText('item'));
    expect(viewport(container)).toContainElement(content);
  });

  it('keeps the dnd-scrollbar test id with withDnd', () => {
    renderNucleon(<Scrollbar withDnd>content</Scrollbar>);

    expect(screen.getByTestId('dnd-scrollbar')).toHaveTextContent('content');
    expect(screen.queryByTestId('virtual-scrollbar')).toBeNull();
  });

  it.each([
    [240, '240px'],
    ['100vh', '100vh'],
  ])('puts maxHeight %o on the box and on its viewport', (maxHeight, css) => {
    const { container } = renderNucleon(
      <Scrollbar maxHeight={maxHeight}>content</Scrollbar>,
    );

    expect(declarationsFor(root(container))).toContain(`max-height:${css}`);
    expect(declarationsFor(viewport(container), { within: root(container) })).toContain(
      `max-height:${css}`,
    );
  });

  it('sets no max-height without maxHeight', () => {
    const { container } = renderNucleon(<Scrollbar>content</Scrollbar>);

    expect(declarationsFor(root(container))).not.toContain('max-height');
    expect(declarationsFor(viewport(container), { within: root(container) })).not.toContain('max-height');
  });

  it.each([
    [{}, 'contain'],
    [{ overscrollBehavior: 'auto' as const }, 'auto'],
    [{ overscrollBehavior: 'none' as const }, 'none'],
    [{ overscrollBehavior: 'auto' as const, confineScroll: true }, 'contain'],
  ])('sets the viewport overscroll for %o to %s', (props, behaviour) => {
    const { container } = renderNucleon(
      <Scrollbar {...props}>content</Scrollbar>,
    );

    expect(declarationsFor(viewport(container), { within: root(container) })).toContain(
      `overscroll-behavior:${behaviour}`,
    );
  });

  it('shows both bars by default and one when scrollbarOptions suppresses an axis', () => {
    const { container, rerender } = renderNucleon(
      <Scrollbar>content</Scrollbar>,
    );
    expect(root(container)).toHaveAttribute('data-bars', 'both');

    rerender(
      <Scrollbar scrollbarOptions={{ suppressScrollX: true }}>content</Scrollbar>,
    );
    expect(root(container)).toHaveAttribute('data-bars', 'vertical');

    rerender(
      <Scrollbar scrollbarOptions={{ suppressScrollY: true }}>content</Scrollbar>,
    );
    expect(root(container)).toHaveAttribute('data-bars', 'horizontal');
  });

  it('calls onScroll with the viewport as currentTarget', () => {
    const onScroll = vi.fn((event: React.UIEvent) => event.currentTarget);
    const { container } = renderNucleon(
      <Scrollbar onScroll={onScroll}>content</Scrollbar>,
    );

    scrollTo(viewport(container), { scrollTop: 40 });

    expect(onScroll).toHaveBeenCalledTimes(1);
    expect(onScroll).toHaveReturnedWith(viewport(container));
  });

  describe('reaching the end', () => {
    it('calls onYReachEnd and fetchData once per end position', () => {
      const onYReachEnd = vi.fn();
      const fetchData = vi.fn();
      const { container } = renderNucleon(
        <Scrollbar hasMore onYReachEnd={onYReachEnd} fetchData={fetchData}>
          content
        </Scrollbar>,
      );
      const scroller = viewport(container);

      scrollTo(scroller, { scrollTop: 150 });
      expect(onYReachEnd).not.toHaveBeenCalled();

      scrollTo(scroller, { scrollTop: 200 });
      scrollTo(scroller, { scrollTop: 200 });
      expect(onYReachEnd).toHaveBeenCalledTimes(1);
      expect(fetchData).toHaveBeenCalledTimes(1);

      scrollTo(scroller, { scrollTop: 100 });
      scrollTo(scroller, { scrollTop: 200 });
      expect(onYReachEnd).toHaveBeenCalledTimes(2);

      scrollTo(scroller, { scrollTop: 400, scrollHeight: 500 });
      expect(onYReachEnd).toHaveBeenCalledTimes(3);
      expect(fetchData).toHaveBeenCalledTimes(3);
    });

    it.each([
      [{ hasMore: false }],
      [{ hasMore: true, loading: true }],
    ])('calls onYReachEnd but not fetchData with %o', (props) => {
      const onYReachEnd = vi.fn();
      const fetchData = vi.fn();
      const { container } = renderNucleon(
        <Scrollbar {...props} onYReachEnd={onYReachEnd} fetchData={fetchData}>
          content
        </Scrollbar>,
      );

      scrollTo(viewport(container), { scrollTop: 200 });

      expect(onYReachEnd).toHaveBeenCalledTimes(1);
      expect(fetchData).not.toHaveBeenCalled();
    });

    it('with withDnd, calls both on every scroll at the end, and only with hasMore', () => {
      const onYReachEnd = vi.fn();
      const fetchData = vi.fn();
      const { container, rerender } = renderNucleon(
        <Scrollbar withDnd onYReachEnd={onYReachEnd} fetchData={fetchData}>
          content
        </Scrollbar>,
      );

      scrollTo(viewport(container), { scrollTop: 200 });
      expect(onYReachEnd).not.toHaveBeenCalled();

      rerender(
        <Scrollbar
          withDnd
          hasMore
          loading
          onYReachEnd={onYReachEnd}
          fetchData={fetchData}
        >
          content
        </Scrollbar>,
      );
      scrollTo(viewport(container), { scrollTop: 200 });
      scrollTo(viewport(container), { scrollTop: 200 });
      expect(onYReachEnd).toHaveBeenCalledTimes(2);
      expect(fetchData).toHaveBeenCalledTimes(2);
    });
  });

  it('shows a spinner over the box, outside the scrolled content, while loading, without remounting the viewport', () => {
    const { container, rerender } = renderNucleon(
      <Scrollbar loading>content</Scrollbar>,
    );

    const box = root(container) as HTMLElement;
    const scroller = viewport(container);
    const spinner = box.querySelector('[data-slot="spinner"]');
    expect(box).toHaveAttribute('aria-busy', 'true');
    expect(spinner).not.toBeNull();
    expect(spinner).toHaveAttribute('aria-hidden', 'true');
    expect(viewport(container).contains(spinner)).toBe(false);

    rerender(<Scrollbar>content</Scrollbar>);
    expect(root(container)).toBe(box);
    expect(viewport(container)).toBe(scroller);
    expect(box).not.toHaveAttribute('aria-busy');
    expect(box.querySelector('[data-slot="spinner"]')).toBeNull();
  });

  it('stops wheel events at the box with confineScroll', () => {
    const onParentWheel = vi.fn();
    const { container, rerender } = renderNucleon(
      // biome-ignore lint/a11y/noStaticElementInteractions: a test probe for wheel propagation
      <div onWheel={onParentWheel}>
        <Scrollbar>content</Scrollbar>
      </div>,
    );

    fireEvent.wheel(viewport(container));
    expect(onParentWheel).toHaveBeenCalledTimes(1);

    rerender(
      // biome-ignore lint/a11y/noStaticElementInteractions: a test probe for wheel propagation
      <div onWheel={onParentWheel}>
        <Scrollbar confineScroll>content</Scrollbar>
      </div>,
    );
    fireEvent.wheel(viewport(container));
    expect(onParentWheel).toHaveBeenCalledTimes(1);
  });

  it('warns about largeSize and perfect-scrollbar-only options, and not about absolute', () => {
    renderNucleon(
      <Scrollbar
        absolute
        largeSize
        scrollbarOptions={{ suppressScrollX: true, minScrollbarLength: 20 }}
      >
        content
      </Scrollbar>,
    );

    expect(designCompatWarning).toHaveBeenCalledWith(
      'ds-scrollbar',
      'largeSize',
      expect.any(String),
    );
    expect(designCompatWarning).toHaveBeenCalledWith(
      'ds-scrollbar',
      'scrollbarOptions',
      expect.stringContaining('minScrollbarLength'),
    );
    expect(designCompatWarning).toHaveBeenCalledTimes(2);
  });

  it('renders perfect-scrollbar in the legacy design', () => {
    const ref = createRef<HTMLElement>();
    const { container } = renderWithProvider(
      <Scrollbar ref={ref}>content</Scrollbar>,
    );

    expect(container.querySelector('[data-slot="scroll-area"]')).toBeNull();
    expect(ref.current).toHaveClass('scrollbar-container', 'ps');
    expect(screen.getByTestId('virtual-scrollbar')).toBeInTheDocument();
  });
});
