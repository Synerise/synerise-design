import React from 'react';
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { renderWithProvider } from '@synerise/ds-core/testing';
import Modal from '@synerise/ds-modal';
import { describe, it, expect, vi } from 'vitest';

import RichText from '../RichText';

const getProseMirror = () =>
  document.querySelector('.ProseMirror') as HTMLElement;

const renderReady = async (ui: React.ReactElement) => {
  const result = renderWithProvider(ui);
  await waitFor(() => expect(getProseMirror()).toBeTruthy());
  return result;
};

const openFullscreen = () =>
  fireEvent.click(screen.getByRole('button', { name: 'Fullscreen' }));

describe('RichText fullscreen', () => {
  it('shows the Fullscreen button only with allowFullscreen, and not when disabled', async () => {
    const { rerender } = await renderReady(<RichText />);
    expect(screen.queryByRole('button', { name: 'Fullscreen' })).toBeNull();

    rerender(<RichText allowFullscreen />);
    expect(screen.getByRole('button', { name: 'Fullscreen' })).toBeTruthy();

    rerender(<RichText allowFullscreen readOnly />);
    expect(screen.getByRole('button', { name: 'Fullscreen' })).toBeTruthy();

    rerender(<RichText allowFullscreen disabled />);
    expect(screen.queryByRole('button', { name: 'Fullscreen' })).toBeNull();
  });

  it('moves the same editor into a fullscreen dialog and back', async () => {
    const onFullscreenChange = vi.fn();
    await renderReady(
      <RichText
        allowFullscreen
        label="Body"
        defaultValue="<p>Hello</p>"
        onFullscreenChange={onFullscreenChange}
      />,
    );
    const editorNode = getProseMirror();

    openFullscreen();

    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('Body')).toBeTruthy();
    expect(dialog.contains(editorNode)).toBe(true);
    expect(getProseMirror()).toBe(editorNode);
    expect(within(dialog).queryByRole('button', { name: 'Fullscreen' })).toBeNull();
    expect(onFullscreenChange).toHaveBeenLastCalledWith(true);

    fireEvent.click(within(dialog).getByRole('button', { name: 'Close fullscreen' }));

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(getProseMirror()).toBe(editorNode);
    expect(
      screen.getByTestId('rich-text-wrapper').contains(editorNode),
    ).toBe(true);
    expect(editorNode.textContent).toBe('Hello');
    expect(onFullscreenChange).toHaveBeenLastCalledWith(false);
  });

  it('closes on Escape and returns focus to the Fullscreen button', async () => {
    await renderReady(<RichText allowFullscreen />);
    openFullscreen();

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Fullscreen' }),
    );
  });

  it('closes on Escape pressed inside the editor', async () => {
    const onFullscreenChange = vi.fn();
    await renderReady(
      <RichText allowFullscreen onFullscreenChange={onFullscreenChange} />,
    );
    openFullscreen();

    fireEvent.keyDown(getProseMirror(), { key: 'Escape' });

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(onFullscreenChange).toHaveBeenLastCalledWith(false);
  });

  it('closes only fullscreen, not an enclosing modal, on Escape inside the editor', async () => {
    const onOuterCancel = vi.fn();
    await renderReady(
      <Modal open title="Outer" onCancel={onOuterCancel}>
        <RichText allowFullscreen />
      </Modal>,
    );
    openFullscreen();
    expect(screen.getAllByRole('dialog')).toHaveLength(2);

    fireEvent.keyDown(getProseMirror(), { key: 'Escape' });

    expect(screen.getAllByRole('dialog')).toHaveLength(1);
    expect(onOuterCancel).not.toHaveBeenCalled();
  });

  it('falls back to fullscreenLabel, then the default title', async () => {
    const { rerender } = await renderReady(
      <RichText allowFullscreen label="Body" fullscreenLabel="Article body" />,
    );
    openFullscreen();
    expect(within(screen.getByRole('dialog')).getByText('Article body')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Close fullscreen' }));

    rerender(<RichText allowFullscreen />);
    openFullscreen();
    expect(within(screen.getByRole('dialog')).getByText('Rich text')).toBeTruthy();
  });

  it('keeps the code snippet node view working after a fullscreen round trip', async () => {
    await renderReady(
      <RichText
        allowFullscreen
        defaultValue={'<pre data-type="code-snippet"><code>npm i</code></pre>'}
      />,
    );
    expect(document.querySelector('.ds-rt-code-snippet')).toBeTruthy();

    openFullscreen();
    await waitFor(() =>
      expect(
        screen.getByRole('dialog').querySelector('.ds-rt-code-snippet'),
      ).toBeTruthy(),
    );
    fireEvent.click(screen.getByRole('button', { name: 'Close fullscreen' }));

    await waitFor(() =>
      expect(document.querySelector('.ds-rt-code-snippet')).toBeTruthy(),
    );
    expect(document.querySelector('.ds-rt-code-snippet')?.textContent).toContain(
      'npm i',
    );
  });

  it('supports markdown source mode inside fullscreen', async () => {
    const onChange = vi.fn();
    await renderReady(
      <RichText
        format="markdown"
        allowMarkdownSource
        allowFullscreen
        onChange={onChange}
      />,
    );
    openFullscreen();
    const dialog = screen.getByRole('dialog');

    fireEvent.click(within(dialog).getByRole('button', { name: 'Markdown' }));
    fireEvent.change(
      within(dialog).getByRole('textbox', { name: 'Markdown source' }),
      { target: { value: '**bold**' } },
    );
    expect(onChange).toHaveBeenLastCalledWith('**bold**');

    fireEvent.click(within(dialog).getByRole('button', { name: 'Close fullscreen' }));
    expect(
      (screen.getByRole('textbox', { name: 'Markdown source' }) as HTMLTextAreaElement)
        .value,
    ).toBe('**bold**');
  });

  it('stays in edit mode when clicking inside the fullscreen dialog in subtle mode', async () => {
    await renderReady(<RichText subtle allowFullscreen />);
    fireEvent.click(screen.getByTestId('rich-text-editor-wrapper'));
    openFullscreen();

    const dialog = screen.getByRole('dialog');
    fireEvent.mouseDown(dialog);
    fireEvent.click(dialog);
    fireEvent.click(within(dialog).getByRole('button', { name: 'Close fullscreen' }));

    expect(screen.queryByTestId('rich-text-subtle-edit-icon')).toBeNull();
  });
});
