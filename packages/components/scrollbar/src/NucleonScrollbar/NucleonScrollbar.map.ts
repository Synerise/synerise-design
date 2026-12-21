import type { ScrollAreaBars } from '@synerise/nucleon/ScrollArea';

import type { VirtualScrollbarProps } from '../Scrollbar.types';

export type Change = 'same' | 'renamed' | 'changed' | 'dropped';

type ScrollbarOptions = NonNullable<VirtualScrollbarProps['scrollbarOptions']>;

/** perfect-scrollbar options the adapter carries over; every other one is dropped. */
const MAPPED_OPTIONS: string[] = [
  'suppressScrollX',
  'suppressScrollY',
  'wheelPropagation',
];

export type ScrollbarAxes = {
  bars: ScrollAreaBars;
  /** The set options that configured the perfect-scrollbar engine, which is gone. */
  dropped: string[];
};

/**
 * Which Nucleon bars a legacy scrollbar gets. Both, as perfect-scrollbar showed a rail for each
 * axis that overflows, unless `scrollbarOptions` suppressed one.
 */
export const scrollbarAxes = (options?: ScrollbarOptions): ScrollbarAxes => {
  const { suppressScrollX, suppressScrollY } = options ?? {};
  const bars: ScrollAreaBars =
    suppressScrollX && !suppressScrollY
      ? 'vertical'
      : suppressScrollY && !suppressScrollX
        ? 'horizontal'
        : 'both';
  const dropped = Object.entries(options ?? {})
    .filter(
      ([key, value]) => value !== undefined && !MAPPED_OPTIONS.includes(key),
    )
    .map(([key]) => key);
  return { bars, dropped };
};

/** A `maxHeight` prop as a CSS length: numbers are pixels, strings pass through. */
export const toCssLength = (value?: string | number): string | undefined =>
  typeof value === 'number' ? `${value}px` : value;

/** The viewport is scrolled to its end, within a pixel of rounding. */
export const isAtYEnd = ({
  scrollTop,
  clientHeight,
  scrollHeight,
}: Pick<HTMLElement, 'scrollTop' | 'clientHeight' | 'scrollHeight'>): boolean =>
  scrollHeight > clientHeight && scrollTop + clientHeight >= scrollHeight - 1;

/** The legacy API row by row, for the package docs and the compat page. */
export const MAPPING: {
  was: string;
  now: string;
  change: Change;
  note: string;
}[] = [
  {
    was: 'Scrollbar root div (className, height 100%)',
    now: 'Nucleon ScrollArea root (.ds-scrollbar + className, height 100%)',
    change: 'same',
    note: 'data-* and aria-* attributes go on the root too.',
  },
  {
    was: 'ref: the perfect-scrollbar container, the element that scrolls',
    now: 'ScrollArea viewportRef, the viewport that scrolls',
    change: 'same',
    note: 'Set in the commit, so a child effect can already read it.',
  },
  {
    was: '.scrollbar-container.perfect-scrollbar-wrapper on the scroll node',
    now: 'viewportClassName: ds-scrollbar-viewport scrollbar-container perfect-scrollbar-wrapper',
    change: 'same',
    note: 'No .ps: perfect-scrollbar CSS would stop the viewport scrolling.',
  },
  {
    was: 'div[data-testid=virtual-scrollbar] (dnd-scrollbar with withDnd), classes, style',
    now: 'One div inside the ScrollArea content with the same test id, classes and style',
    change: 'same',
    note: '',
  },
  {
    was: 'maxHeight',
    now: 'max-height on the viewport',
    change: 'same',
    note: 'Numbers are pixels.',
  },
  {
    was: 'An x and a y rail, each shown when its axis overflows',
    now: "bars 'both': Base UI renders a bar only for an axis that overflows",
    change: 'same',
    note: 'The bars are 8 px Nucleon overlays shown on hover and while scrolling.',
  },
  {
    was: 'onScroll',
    now: 'ScrollArea onScroll, on the viewport',
    change: 'same',
    note: '',
  },
  {
    was: 'onYReachEnd, fetchData, hasMore',
    now: 'The adapter detects the end in the viewport scroll handler',
    change: 'same',
    note: 'Once per end position; fetchData needs hasMore and no loading. withDnd needs hasMore for both, as before.',
  },
  {
    was: 'loading: a spinner over a tinted mask, content dimmed',
    now: 'Nucleon Spinner over the box; the root is aria-busy',
    change: 'changed',
    note: 'No mask and no dimming.',
  },
  {
    was: 'absolute, and the 11 px bar gutter without it',
    now: 'Nothing: Nucleon bars overlay the content',
    change: 'dropped',
    note: 'No warning: both values end in the same box.',
  },
  {
    was: 'largeSize',
    now: 'Nothing: Nucleon has one bar size',
    change: 'dropped',
    note: 'Warns once.',
  },
  {
    was: 'confineScroll',
    now: 'overscroll-behavior: contain on the viewport, and wheel events stop at the root',
    change: 'changed',
    note: 'The wheel is no longer cancelled: the viewport scrolls natively.',
  },
  {
    was: "overscrollBehavior ('contain' by default)",
    now: 'overscroll-behavior on the viewport',
    change: 'same',
    note: '',
  },
  {
    was: 'scrollbarOptions',
    now: "suppressScrollX → bars 'vertical', suppressScrollY → bars 'horizontal'",
    change: 'changed',
    note: 'wheelPropagation: false is the default (contain); any other option warns once.',
  },
  {
    was: 'withDnd: a custom draggable thumb',
    now: 'The same ScrollArea: its thumb is draggable',
    change: 'changed',
    note: 'Keeps the dnd-scrollbar test id.',
  },
  {
    was: '.ps__rail-* / .ps__thumb-* selectors',
    now: '[data-slot=scroll-area-scrollbar] / [data-slot=scroll-area-thumb]',
    change: 'renamed',
    note: 'Overrides written for perfect-scrollbar no longer match.',
  },
  {
    was: 'A scroll node outside the tab order',
    now: 'An overflowing viewport is a tab stop with a focus ring',
    change: 'changed',
    note: 'Nucleon behaviour: keyboard users can scroll a box that has no focusable content.',
  },
];
