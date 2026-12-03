import React from 'react';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { renderWithProvider } from '@synerise/ds-core/testing';
import { describe, it, expect, vi } from 'vitest';

import RichText from '../RichText';

const getProseMirror = (container: HTMLElement) =>
  container.querySelector('.ProseMirror') as HTMLElement;

const renderReady = async (ui: React.ReactElement) => {
  const result = renderWithProvider(ui);
  await waitFor(() => expect(getProseMirror(result.container)).toBeTruthy());
  return result;
};

const getSourceTextarea = () =>
  screen.queryByRole('textbox', { name: 'Markdown source' });

describe('RichText markdown source', () => {
  it('shows the Markdown toggle only for format="markdown" with allowMarkdownSource', async () => {
    const { rerender } = await renderReady(<RichText allowMarkdownSource />);
    expect(screen.queryByRole('button', { name: 'Markdown' })).toBeNull();

    rerender(<RichText format="markdown" />);
    expect(screen.queryByRole('button', { name: 'Markdown' })).toBeNull();

    rerender(<RichText format="markdown" allowMarkdownSource />);
    expect(screen.getByRole('button', { name: 'Markdown' })).toBeTruthy();
  });

  it('hides the Markdown toggle when readOnly or disabled', async () => {
    const { rerender } = await renderReady(
      <RichText format="markdown" allowMarkdownSource readOnly />,
    );
    expect(screen.queryByRole('button', { name: 'Markdown' })).toBeNull();

    rerender(<RichText format="markdown" allowMarkdownSource disabled />);
    expect(screen.queryByRole('button', { name: 'Markdown' })).toBeNull();
  });

  it('shows the serialized markdown of the current content', async () => {
    await renderReady(
      <RichText
        format="markdown"
        allowMarkdownSource
        defaultValue={'# Title\n\nSome **bold** text'}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Markdown' }));

    const textarea = getSourceTextarea() as HTMLTextAreaElement;
    expect(textarea).toBeTruthy();
    expect(textarea.value).toBe('# Title\n\nSome **bold** text');
    const previewButton = screen.getByRole('button', { name: 'Preview' });
    expect(previewButton.hasAttribute('aria-pressed')).toBe(false);
    expect(screen.queryByRole('button', { name: 'Markdown' })).toBeNull();
  });

  it('emits the raw markdown while typing and renders it back in preview without an extra onChange', async () => {
    const onChange = vi.fn();
    const { container } = await renderReady(
      <RichText format="markdown" allowMarkdownSource onChange={onChange} />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Markdown' }));
    fireEvent.change(getSourceTextarea() as HTMLTextAreaElement, {
      target: { value: '## Hello\n\n- one\n- two' },
    });
    expect(onChange).toHaveBeenLastCalledWith('## Hello\n\n- one\n- two');
    const callsBeforePreview = onChange.mock.calls.length;

    fireEvent.click(screen.getByRole('button', { name: 'Preview' }));

    expect(getSourceTextarea()).toBeNull();
    const proseMirror = getProseMirror(container);
    expect(proseMirror.querySelector('h2')?.textContent).toBe('Hello');
    expect(proseMirror.querySelectorAll('li')).toHaveLength(2);
    expect(onChange).toHaveBeenCalledTimes(callsBeforePreview);
  });

  it('updates the source when a controlled value changes in markdown mode', async () => {
    const { rerender } = await renderReady(
      <RichText format="markdown" allowMarkdownSource value="first" />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Markdown' }));
    expect((getSourceTextarea() as HTMLTextAreaElement).value).toBe('first');

    rerender(<RichText format="markdown" allowMarkdownSource value="second" />);
    expect((getSourceTextarea() as HTMLTextAreaElement).value).toBe('second');
  });

  it('disables the formatting toolbar in markdown mode', async () => {
    await renderReady(<RichText format="markdown" allowMarkdownSource />);
    const bold = () =>
      screen.getByTestId('ds-icon-bold-m').closest('button') as HTMLElement;
    expect(bold().hasAttribute('disabled')).toBe(false);

    fireEvent.click(screen.getByRole('button', { name: 'Markdown' }));
    expect(bold().hasAttribute('disabled')).toBe(true);
  });
});
