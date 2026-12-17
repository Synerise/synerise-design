import React, { type ReactNode } from 'react';
import { fireEvent, renderHook, screen, within } from '@testing-library/react';
import { DSProvider } from '@synerise/ds-core';
import { renderWithProvider } from '@synerise/ds-core/testing';
import { describe, expect, it, vi } from 'vitest';

import { useTexts } from '../hooks';
import RichText from '../RichText';

const UNMATCHED_DEFAULT_LOCALE = 'xx';

const renderTexts = (locale: string) => {
  const onErrorIntl = vi.fn();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <DSProvider
      locale={locale}
      defaultLocale={UNMATCHED_DEFAULT_LOCALE}
      onErrorIntl={onErrorIntl}
    >
      {children}
    </DSProvider>
  );
  const { result } = renderHook(() => useTexts(), { wrapper });
  return { texts: result.current, onErrorIntl };
};

describe('RichText translations', () => {
  it.each(['en', 'pl', 'es', 'pt'])(
    'resolves every text from the %s catalogue',
    (locale) => {
      const { onErrorIntl } = renderTexts(locale);
      expect(onErrorIntl).not.toHaveBeenCalled();
    },
  );

  it.each([
    ['pl', 'Pogrubienie', 'Pełny ekran'],
    ['es', 'Negrita', 'Pantalla completa'],
    ['pt', 'Negrito', 'Tela cheia'],
    ['en', 'Bold', 'Fullscreen'],
  ])('translates the toolbar and bottom bar in %s', (locale, bold, full) => {
    const { texts } = renderTexts(locale);
    expect(texts.bold).toBe(bold);

    renderWithProvider(<RichText allowFullscreen />, undefined, { locale });
    expect(screen.getByRole('button', { name: full })).toBeTruthy();
  });

  it('translates the fullscreen modal title and close button', () => {
    renderWithProvider(<RichText allowFullscreen />, undefined, {
      locale: 'pl',
    });
    fireEvent.click(screen.getByRole('button', { name: 'Pełny ekran' }));

    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('Tekst sformatowany')).toBeTruthy();
    expect(
      within(dialog).getByRole('button', { name: 'Zamknij pełny ekran' }),
    ).toBeTruthy();
  });

  it('lets the texts prop override a translation', () => {
    renderWithProvider(
      <RichText allowFullscreen texts={{ fullscreen: 'Expand' }} />,
      undefined,
      { locale: 'pl' },
    );
    expect(screen.getByRole('button', { name: 'Expand' })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Pełny ekran' })).toBeNull();
  });
});
