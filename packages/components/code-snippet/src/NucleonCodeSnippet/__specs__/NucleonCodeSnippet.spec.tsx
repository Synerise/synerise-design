import { act, fireEvent, screen } from '@testing-library/react';
import React from 'react';
import styled from 'styled-components';

import { designCompatWarning } from '@synerise/ds-core';
import {
  checkDesignContract,
  renderWithProvider,
} from '@synerise/ds-core/testing';

import CodeSnippet, { CodeSnippetType, FontSize } from '../../index';

vi.mock('@synerise/ds-core', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@synerise/ds-core')>()),
  designCompatWarning: vi.fn(),
}));

const LINES = 'line 1\nline 2\nline 3\nline 4\nline 5\nline 6\nline 7\nline 8';

const renderNucleon = (node: React.ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

const lineTexts = (container: HTMLElement) =>
  Array.from(
    container.querySelectorAll('[data-slot="code-content"] > span'),
    (span) => span.textContent,
  );

describe('CodeSnippet design contract', () => {
  // The legacy snippet has no ref and drops style, so only the adapter is checked.
  it.each([
    ['inline code', {}],
    ['a single line', { type: CodeSnippetType.SINGLE_LINE }],
    ['a block', { type: CodeSnippetType.MULTI_LINE }],
  ])('keeps the DOM contract for %s', (_, props) => {
    expect(
      checkDesignContract({
        name: 'code-snippet',
        Component: CodeSnippet,
        props: { ...props, children: 'code' },
        designs: ['nucleon'],
      }),
    ).toEqual([]);
  });
});

describe('CodeSnippet under design="nucleon"', () => {
  beforeEach(() => {
    vi.mocked(designCompatWarning).mockClear();
  });

  it('renders inline code as Nucleon InlineCode', () => {
    renderNucleon(<CodeSnippet className="mine">user_id</CodeSnippet>);
    const code = screen.getByText('user_id');

    expect(code.tagName).toBe('CODE');
    expect(code).toHaveAttribute('data-slot', 'inline-code');
    expect(code).toHaveClass(
      'ds-code-snippet',
      'ds-code-snippet-inline',
      'mine',
    );
  });

  it('renders a single line as a read-only Nucleon line with a copy button', () => {
    const { container } = renderNucleon(
      <CodeSnippet type={CodeSnippetType.SINGLE_LINE} tooltipTitleHover="Kopiuj">
        npm install
      </CodeSnippet>,
    );
    const root = container.querySelector('[data-slot="code"]');

    expect(root).toHaveAttribute('data-variant', 'line');
    expect(root).toHaveClass('ds-code-snippet-single-line');
    expect(screen.getByDisplayValue('npm install')).toHaveAttribute(
      'readonly',
    );
    expect(screen.getByRole('button', { name: 'Kopiuj' })).toBeInTheDocument();
  });

  it('renders a block line by line, clipped to rows, with Show more', () => {
    const onExpand = vi.fn();
    const { container } = renderNucleon(
      <CodeSnippet
        type={CodeSnippetType.MULTI_LINE}
        rows={4}
        labelBeforeExpanded="More"
        labelAfterExpanded="Less"
        onExpand={onExpand}
      >
        {LINES}
      </CodeSnippet>,
    );
    const content = container.querySelector('[data-slot="code-content"]');

    expect(container.querySelector('[data-slot="code"]')).toHaveClass(
      'ds-code-snippet',
      'ds-code-snippet-multi-line',
    );
    expect(lineTexts(container)).toHaveLength(8);
    expect(content).toHaveAttribute('data-clipped', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'More' }));

    expect(onExpand).toHaveBeenCalledTimes(1);
    expect(content).not.toHaveAttribute('data-clipped');
    expect(screen.getByRole('button', { name: 'Less' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  });

  it('starts expanded and wrapped', () => {
    const { container } = renderNucleon(
      <CodeSnippet type={CodeSnippetType.MULTI_LINE} rows={4} expanded wrap>
        {LINES}
      </CodeSnippet>,
    );
    const content = container.querySelector('[data-slot="code-content"]');

    expect(content).not.toHaveAttribute('data-clipped');
    expect(content).toHaveAttribute('data-wrapped', 'true');
    expect(screen.getByRole('button', { name: 'Show less' })).toBeVisible();
  });

  it('shows every line and no Show more for hideExpandButton', () => {
    const { container } = renderNucleon(
      <CodeSnippet type={CodeSnippetType.MULTI_LINE} rows={4} hideExpandButton>
        {LINES}
      </CodeSnippet>,
    );

    expect(
      container.querySelector('[data-slot="code-content"]'),
    ).not.toHaveAttribute('data-clipped');
    expect(container.querySelector('[data-slot="code-bar"]')).toBeNull();
    expect(designCompatWarning).toHaveBeenCalledWith(
      'ds-code-snippet',
      'hideExpandButton',
      expect.any(String),
    );
  });

  it('hides the copy button of a block for hideCopyButton', () => {
    renderNucleon(
      <CodeSnippet type={CodeSnippetType.MULTI_LINE} hideCopyButton>
        {LINES}
      </CodeSnippet>,
    );

    expect(screen.queryByRole('button', { name: 'Copy' })).toBeNull();
  });

  it('copies the code and calls onCopy', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
    const onCopy = vi.fn();
    renderNucleon(
      <CodeSnippet
        type={CodeSnippetType.SINGLE_LINE}
        tooltipTitleClick="Done!"
        onCopy={onCopy}
      >
        npm install
      </CodeSnippet>,
    );

    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
    });

    expect(writeText).toHaveBeenCalledWith('npm install');
    expect(onCopy).toHaveBeenCalledWith();
    expect(screen.getByRole('status')).toHaveTextContent('Done!');
  });

  it('keeps style, className and styled() overrides on the root', () => {
    const Wide = styled(CodeSnippet)`
      outline-offset: 3px;
    `;
    const { container } = renderNucleon(
      <Wide
        type={CodeSnippetType.MULTI_LINE}
        className="mine"
        style={{ width: '100%' }}
      >
        code
      </Wide>,
    );
    const root = container.querySelector<HTMLElement>('[data-slot="code"]');

    expect(root).toHaveClass('mine');
    expect(root?.style.width).toBe('100%');
    expect(root && getComputedStyle(root).outlineOffset).toBe('3px');
  });

  it('warns once about what Nucleon drops', () => {
    renderNucleon(
      <CodeSnippet
        type={CodeSnippetType.SINGLE_LINE}
        fontSize={FontSize.MEDIUM}
        customTriggerComponent={<span>copy</span>}
      >
        code
      </CodeSnippet>,
    );

    expect(vi.mocked(designCompatWarning).mock.calls.map(([, prop]) => prop)).toEqual([
      'fontSize',
      'customTriggerComponent',
    ]);
  });

  it('still renders the legacy snippet outside the Nucleon design', () => {
    const { container } = renderWithProvider(
      <CodeSnippet type={CodeSnippetType.MULTI_LINE}>{LINES}</CodeSnippet>,
    );

    expect(container.querySelector('[data-slot="code"]')).toBeNull();
    expect(container.querySelector('pre code')).toHaveTextContent('line 1');
  });
});
