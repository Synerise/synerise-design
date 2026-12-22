import React from 'react';

import { toast } from '@synerise/nucleon/Toast';
import { act, screen } from '@testing-library/react';

import renderWithProvider from '../../testing/renderWithProvider/renderWithProvider';
import { TOASTER_DEFAULTS } from '../constants';
import { getToasterDesign } from '../toasterClaim';

const viewport = () =>
  document.querySelector<HTMLElement>('[data-slot="toast-viewport"]');

describe('Toaster under design="nucleon"', () => {
  afterEach(() => {
    act(() => toast.close());
  });

  it('mounts Nucleon’s toast stack in place of react-hot-toast', async () => {
    renderWithProvider(<div />, undefined, {
      design: 'nucleon',
      toasterProps: TOASTER_DEFAULTS,
    });

    act(() => {
      toast.success('Saved');
    });

    expect(await screen.findByText('Saved')).toBeInTheDocument();
    expect(viewport()).toHaveAttribute('aria-label', 'Notifications');
    expect(document.querySelector('[data-rht-toaster]')).toBeNull();
  });

  it('claims the toasts for its design while mounted', () => {
    const nucleon = renderWithProvider(<div />, undefined, {
      design: 'nucleon',
      toasterProps: TOASTER_DEFAULTS,
    });
    expect(getToasterDesign()).toBe('nucleon');
    nucleon.unmount();
    expect(getToasterDesign()).toBeUndefined();

    const legacy = renderWithProvider(<div />, undefined, {
      toasterProps: TOASTER_DEFAULTS,
    });
    expect(getToasterDesign()).toBe('legacy');
    legacy.unmount();
  });

  it('mounts no toaster and claims nothing when toasterProps is false', () => {
    renderWithProvider(<div />, undefined, {
      design: 'nucleon',
      toasterProps: false,
    });

    expect(viewport()).toBeNull();
    expect(getToasterDesign()).toBeUndefined();
  });

  it('names the landmark and the close button in the provider’s locale', async () => {
    renderWithProvider(<div />, undefined, {
      design: 'nucleon',
      toasterProps: TOASTER_DEFAULTS,
      locale: 'pl',
    });

    act(() => {
      toast.info('Zapisano', { isDismissable: true });
    });

    await screen.findByText('Zapisano');
    expect(viewport()).toHaveAttribute('aria-label', 'Powiadomienia');
    expect(screen.getByRole('button', { name: 'Zamknij' })).toBeInTheDocument();
  });

  it('warns about toaster options Nucleon cannot draw, and not about the defaults', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const defaults = renderWithProvider(<div />, undefined, {
      design: 'nucleon',
      toasterProps: TOASTER_DEFAULTS,
    });
    expect(warn).not.toHaveBeenCalled();
    defaults.unmount();

    renderWithProvider(<div />, undefined, {
      design: 'nucleon',
      toasterProps: { ...TOASTER_DEFAULTS, position: 'top-right' },
    });
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('[nucleon-compat] ds-core toasterProps position'),
    );
    warn.mockRestore();
  });
});
