import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';

import {
  checkDesignContract,
  declarationsFor,
  renderWithProvider,
} from '@synerise/ds-core/testing';

import Typography, { Paragraph, Text, Title } from '../../index';
import {
  MAPPING,
  mapTextSize,
  mapTitleLevel,
  TITLE_LEVELS,
} from '../NucleonTypography.map';

const renderNucleon = (node: React.ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

/**
 * Makes every connected element measure as cut off (or not), as a browser would; a detached node
 * measures 0 / 0, so a measurement left on a removed node reads "fits".
 */
const cutOff = { value: false };

const stubTruncation = (isCutOff: boolean) => {
  cutOff.value = isCutOff;
  const offset = vi
    .spyOn(HTMLElement.prototype, 'offsetWidth', 'get')
    .mockImplementation(function (this: HTMLElement) {
      return this.isConnected ? 100 : 0;
    });
  const scroll = vi
    .spyOn(HTMLElement.prototype, 'scrollWidth', 'get')
    .mockImplementation(function (this: HTMLElement) {
      if (!this.isConnected) {
        return 0;
      }
      return cutOff.value ? 300 : 100;
    });
  return () => {
    offset.mockRestore();
    scroll.mockRestore();
  };
};

/** A ResizeObserver whose callbacks the spec fires, as the browser does after the first layout. */
const stubResizeObserver = () => {
  // Other observers (floating-ui's, once a tooltip opens) read the entries, so they get an empty list.
  const callbacks = new Set<(entries: unknown[]) => void>();
  class FiringResizeObserver {
    private readonly callback: (entries: unknown[]) => void;
    constructor(callback: (entries: unknown[]) => void) {
      this.callback = callback;
    }
    observe() {
      callbacks.add(this.callback);
    }
    unobserve() {}
    disconnect() {
      callbacks.delete(this.callback);
    }
  }
  vi.stubGlobal('ResizeObserver', FiringResizeObserver);
  return {
    fire: () => {
      for (const callback of [...callbacks]) {
        callback([]);
      }
    },
    restore: () => vi.unstubAllGlobals(),
  };
};

const wait = (ms: number) =>
  act(() => new Promise((resolve) => setTimeout(resolve, ms)));

/** Past the cut-off check's 100 ms debounce. */
const afterDebounce = () => wait(150);

/** Past the tooltip's open delay, so a tooltip that could open has opened. */
const afterOpenDelay = () => wait(400);

describe('mapTextSize', () => {
  it.each([
    ['medium', 'base'],
    ['small', 'sm'],
    ['xsmall', 'xs'],
    [undefined, 'base'],
  ] as const)('%s → %s', (size, expected) => {
    expect(mapTextSize(size)).toBe(expected);
  });
});

describe('mapTitleLevel', () => {
  it.each([
    [1, '2xl', 'h1'],
    [2, 'xl', 'h2'],
    [3, 'xl', 'h3'],
    [4, 'lg', 'h4'],
    [5, 'base', 'h5'],
    [6, 'sm', 'h6'],
    [7, 'xs', 'h6'],
  ] as const)('level %s → %s on an %s', (level, size, tag) => {
    expect(mapTitleLevel(level)).toEqual({ size, tag });
  });

  it('renders an out-of-range level as level 1', () => {
    expect(mapTitleLevel(9 as 1)).toEqual(TITLE_LEVELS[1]);
  });

  it('documents every component in MAPPING', () => {
    expect(Object.keys(MAPPING)).toEqual(
      expect.arrayContaining(['Text', 'Title', 'Paragraph']),
    );
  });
});

describe('design contract', () => {
  // The legacy components take no ref, so the contract is checked in the Nucleon design.
  it.each([
    ['text', Text, { children: 'Body' }],
    ['title', Title, { level: 3, children: 'Heading' }],
    ['paragraph', Paragraph, { children: 'Body' }],
  ] as const)('%s keeps the DOM contract under design="nucleon"', (name, Component, props) => {
    expect(
      checkDesignContract({
        name,
        Component: Component as never,
        props,
        designs: ['nucleon'],
      }),
    ).toEqual([]);
  });
});

describe('Text under design="nucleon"', () => {
  it('renders a Nucleon Text span with the mapped size, inheriting its colour', () => {
    renderNucleon(
      <Text size="xsmall" data-testid="text">
        Body
      </Text>,
    );
    const text = screen.getByTestId('text');

    expect(text.tagName).toBe('SPAN');
    expect(text).toHaveAttribute('data-slot', 'text');
    expect(text).toHaveClass('ds-text');
    expect(text).toHaveAttribute('data-size', 'xs');
    expect(text).toHaveAttribute('data-weight', 'regular');
    expect(text).toHaveAttribute('data-tone', 'inherit');
  });

  it('maps strong to the medium weight and keeps the call-site style', () => {
    renderNucleon(
      <Text strong style={{ color: 'rgb(1, 2, 3)' }} data-testid="text">
        Body
      </Text>,
    );
    const text = screen.getByTestId('text');

    expect(text).toHaveAttribute('data-weight', 'medium');
    expect(text).toHaveStyle({ color: 'rgb(1, 2, 3)' });
  });

  it('renders the legacy text in the legacy design', () => {
    renderWithProvider(<Text data-testid="text">Body</Text>);

    expect(screen.getByTestId('text')).not.toHaveAttribute('data-slot');
  });
});

describe('Title under design="nucleon"', () => {
  it.each([
    [1, 'H1', '2xl'],
    [3, 'H3', 'xl'],
    [6, 'H6', 'sm'],
    [7, 'H6', 'xs'],
  ] as const)('level %s renders an %s at size %s, medium weight, default tone', (level, tag, size) => {
    renderNucleon(<Title level={level}>Heading</Title>);
    const title = screen.getByText('Heading');

    expect(title.tagName).toBe(tag);
    expect(title).toHaveClass('ds-title');
    expect(title).toHaveAttribute('data-size', size);
    expect(title).toHaveAttribute('data-weight', 'medium');
    expect(title).toHaveAttribute('data-tone', 'default');
  });

  it('keeps the bottom gap unless withoutMargin is set', () => {
    renderNucleon(
      <>
        <Title level={4}>With gap</Title>
        <Title level={4} withoutMargin>
          Without gap
        </Title>
      </>,
    );

    expect(declarationsFor(screen.getByText('With gap'))).toContain(
      'margin-block-end:0.5em',
    );
    expect(declarationsFor(screen.getByText('Without gap'))).toContain(
      'margin-block-end:0',
    );
  });

  it('passes the heading HTML attributes through', () => {
    renderNucleon(
      <Title level={2} id="section" aria-describedby="hint">
        Heading
      </Title>,
    );
    const title = screen.getByText('Heading');

    expect(title).toHaveAttribute('id', 'section');
    expect(title).toHaveAttribute('aria-describedby', 'hint');
  });

  it('is what the Typography namespace renders', () => {
    renderNucleon(<Typography.Title level={5}>Heading</Typography.Title>);

    expect(screen.getByText('Heading')).toHaveAttribute('data-slot', 'text');
  });
});

describe('Paragraph under design="nucleon"', () => {
  it('renders a block span with the mapped size, inheriting its colour', () => {
    renderNucleon(
      <Paragraph size="small" data-testid="paragraph">
        Body
      </Paragraph>,
    );
    const paragraph = screen.getByTestId('paragraph');

    expect(paragraph.tagName).toBe('SPAN');
    expect(paragraph).toHaveClass('ds-paragraph');
    expect(paragraph).toHaveAttribute('data-size', 'sm');
    expect(paragraph).toHaveAttribute('data-tone', 'inherit');
    expect(declarationsFor(paragraph)).toContain('display:block');
  });
});

describe('ellipsis under design="nucleon"', () => {
  let restore: () => void = () => undefined;

  afterEach(() => restore());

  it('truncates the root itself and puts the ellipsis class and data attributes on it', () => {
    restore = stubTruncation(false);
    renderNucleon(
      <Text
        className="own"
        ellipsis={{ tooltip: 'Full text', className: 'cut', 'data-testid': 'cut' }}
      >
        Body
      </Text>,
    );
    const text = screen.getByTestId('cut');

    expect(text).toHaveClass('ds-text', 'own', 'cut');
    expect(text).toHaveAttribute('data-truncated');
    expect(text).toHaveTextContent('Body');
  });

  it('shows the tooltip with the full text while the text is cut off', async () => {
    restore = stubTruncation(true);
    renderNucleon(
      <Title level={4} ellipsis={{ tooltip: 'The whole heading' }}>
        The whole heading
      </Title>,
    );

    await userEvent.hover(screen.getByRole('heading'));

    await waitFor(() =>
      expect(screen.getByRole('tooltip')).toHaveTextContent('The whole heading'),
    );
  });

  it('shows no tooltip while the text fits, even after the open delay', async () => {
    restore = stubTruncation(false);
    renderNucleon(<Text ellipsis={{ tooltip: 'Full text' }}>Body</Text>);

    await userEvent.hover(screen.getByText('Body'));
    await afterOpenDelay();

    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('shows the tooltip only while cut off: fits → cut off → fits', async () => {
    restore = stubTruncation(false);
    const resizeObserver = stubResizeObserver();
    try {
      renderNucleon(
        <Text ellipsis={{ tooltip: 'Full text' }} data-testid="cut">
          Body
        </Text>,
      );
      const node = screen.getByTestId('cut');
      const settle = async (isCutOff: boolean) => {
        cutOff.value = isCutOff;
        act(() => resizeObserver.fire());
        await afterDebounce();
        await userEvent.unhover(node);
        await afterOpenDelay();
        await userEvent.hover(node);
        await afterOpenDelay();
      };

      await settle(false);
      expect(screen.queryByRole('tooltip')).toBeNull();

      await settle(true);
      expect(screen.getByRole('tooltip')).toHaveTextContent('Full text');

      await settle(false);
      await waitFor(() => expect(screen.queryByRole('tooltip')).toBeNull());

      // Cut off again with the pointer gone: nothing reopens it until the next hover.
      await userEvent.unhover(node);
      cutOff.value = true;
      act(() => resizeObserver.fire());
      await afterDebounce();
      await afterOpenDelay();
      expect(screen.queryByRole('tooltip')).toBeNull();
      expect(screen.getByTestId('cut')).toBe(node);
    } finally {
      resizeObserver.restore();
    }
  });

  it.each([
    [
      'Text',
      () => (
        <Text ellipsis={{ tooltip: 'The whole text' }} data-testid="cut">
          The whole text
        </Text>
      ),
    ],
    [
      'Title',
      () => (
        <Title level={4} ellipsis={{ tooltip: 'The whole text' }} data-testid="cut">
          The whole text
        </Title>
      ),
    ],
  ])('%s keeps its node and the tooltip after the resize checks settle', async (_name, render) => {
    restore = stubTruncation(true);
    const resizeObserver = stubResizeObserver();
    try {
      renderNucleon(render());
      const node = screen.getByTestId('cut');

      act(() => resizeObserver.fire());
      await afterDebounce();
      act(() => resizeObserver.fire());
      await afterDebounce();

      const settled = screen.getByTestId('cut');
      expect(settled).toBe(node);
      expect(settled.isConnected).toBe(true);

      await userEvent.hover(settled);
      await waitFor(() =>
        expect(screen.getByRole('tooltip')).toHaveTextContent('The whole text'),
      );
    } finally {
      resizeObserver.restore();
    }
  });
});
