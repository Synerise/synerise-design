import React from 'react';

import { TOASTER_DEFAULTS } from '@synerise/ds-core';
import {
  checkDesignContract,
  renderWithProvider,
} from '@synerise/ds-core/testing';
import { toast as nucleonToast } from '@synerise/nucleon/Toast';
import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import Toast, { dismissToast, showToast } from '../../index';

const renderNucleon = (node: React.ReactNode = <div />) =>
  renderWithProvider(node, undefined, {
    design: 'nucleon',
    toasterProps: TOASTER_DEFAULTS,
  });

const viewport = () =>
  document.querySelector<HTMLElement>('[data-slot="toast-viewport"]');

describe('showToast under a Nucleon toaster', () => {
  afterEach(() => {
    act(() => nucleonToast.close());
  });

  it.each([
    [Toast.success, 'success'],
    [Toast.error, 'destructive'],
    [Toast.warning, 'warning'],
    [Toast.info, 'info'],
  ] as const)('shows the toast in Nucleon’s stack with its tone', async (show, tone) => {
    renderNucleon();

    act(() => {
      show({ message: `Toast ${tone}` });
    });

    const title = await within(viewport() as HTMLElement).findByText(
      `Toast ${tone}`,
    );
    expect(title.closest('[data-type]')).toHaveAttribute('data-type', tone);
    expect(document.querySelector('[data-rht-toaster]')).toBeNull();
  });

  it('returns the toastId, which dismissToast closes', async () => {
    const onDismiss = vi.fn();
    renderNucleon();

    let id = '';
    act(() => {
      id = showToast('informative', {
        message: 'Exporting',
        toastId: 'export',
        onDismiss,
      });
    });
    expect(id).toBe('export');
    const stack = within(viewport() as HTMLElement);
    await stack.findByText('Exporting');

    act(() => dismissToast('export'));

    await waitFor(() => expect(stack.queryByText('Exporting')).toBeNull());
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('generates an id without a toastId', () => {
    renderNucleon();
    let id = '';
    act(() => {
      id = Toast.success({ message: 'Saved' });
    });
    expect(id).toMatch(/^toast-/);
  });

  // Base UI keeps a toast's root aria-hidden and announces it through its own live region, so
  // role queries inside the stack include hidden elements.
  it('shows the close button for withClose, named by DS.TOAST.CLOSE', async () => {
    renderNucleon();
    act(() => {
      Toast.error({ message: 'Failed', withClose: true });
    });

    const stack = within(viewport() as HTMLElement);
    await stack.findByText('Failed');
    await userEvent.click(stack.getByRole('button', { name: 'Close', hidden: true }));

    await waitFor(() => expect(stack.queryByText('Failed')).toBeNull());
  });

  it('shows description, expanded content and button under the title', async () => {
    const onClick = vi.fn();
    renderNucleon();
    act(() => {
      Toast.error({
        message: 'Validation failed',
        description: 'Fix the fields below',
        expanded: true,
        expandedContent: <span>Name is required</span>,
        button: (
          <button type="button" onClick={onClick}>
            Refresh
          </button>
        ),
      });
    });

    const stack = within(viewport() as HTMLElement);
    await stack.findByText('Validation failed');
    expect(stack.getByText('Fix the fields below')).toBeInTheDocument();
    expect(stack.getByText('Name is required')).toBeInTheDocument();
    await userEvent.click(stack.getByRole('button', { name: 'Refresh', hidden: true }));
    expect(onClick).toHaveBeenCalled();
  });
});

describe('<Toast> under design="nucleon"', () => {
  it('keeps the DOM contract', () => {
    expect(
      checkDesignContract({
        name: 'toast',
        Component: Toast,
        props: { type: 'success', message: 'Saved' },
        statics: ['success', 'error', 'info', 'warning'],
        designs: ['nucleon'],
      }),
    ).toEqual([]);
  });

  it('renders Nucleon’s card with the legacy type attribute and the tone glyph', () => {
    renderNucleon(
      <Toast data-testid="card" type="negative" message="Failed" description="Retry" />,
    );

    const card = screen.getByTestId('card');
    expect(card).toHaveAttribute('data-slot', 'toast');
    expect(card).toHaveAttribute('data-toasttype', 'negative');
    expect(card.querySelector('[data-slot="toast-icon"]')).toHaveAttribute(
      'data-tone',
      'destructive',
    );
    expect(within(card).getByText('Retry')).toBeInTheDocument();
  });

  it('calls onCloseClick from the close button and onDismiss on unmount', async () => {
    const onCloseClick = vi.fn();
    const onDismiss = vi.fn();
    const { unmount } = renderNucleon(
      <Toast
        type="informative"
        message="Filter enabled"
        withClose
        onCloseClick={onCloseClick}
        onDismiss={onDismiss}
      />,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onCloseClick).toHaveBeenCalledTimes(1);

    unmount();
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it('puts the button in the action slot and hides expandedContent until expanded', () => {
    const { rerender } = renderNucleon(
      <Toast
        type="success"
        message="Saved"
        expandedContent={<span>Details</span>}
        button={<button type="button">Open</button>}
      />,
    );

    expect(
      screen.getByRole('button', { name: 'Open' }).closest('[data-slot="toast-action"]'),
    ).not.toBeNull();
    expect(screen.queryByText('Details')).toBeNull();

    rerender(
      <Toast
        type="success"
        message="Saved"
        expanded
        expandedContent={<span>Details</span>}
      />,
    );
    expect(screen.getByText('Details')).toBeInTheDocument();
  });

  it('renders nothing when show is false', () => {
    renderNucleon(<Toast data-testid="card" type="success" message="m" show={false} />);
    expect(screen.queryByTestId('card')).toBeNull();
  });
});
