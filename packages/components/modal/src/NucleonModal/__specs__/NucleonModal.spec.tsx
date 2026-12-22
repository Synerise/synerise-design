import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import React, { createRef, type ReactNode } from 'react';

import { closeAllOverlays } from '@synerise/ds-core';
import {
  checkDesignContract,
  renderWithProvider,
} from '@synerise/ds-core/testing';

import Modal, { ModalFooter } from '../../index';
import type { ModalProps, ModalRef } from '../../Modal.types';
import {
  compatNotes,
  geometryFor,
  MAPPING,
  maxHeightFor,
} from '../NucleonModal.map';

// jsdom has no PointerEvent; Base UI dispatches some presses as one.
beforeAll(() => {
  if (!('PointerEvent' in window)) {
    Object.defineProperty(window, 'PointerEvent', {
      configurable: true,
      value: MouseEvent,
    });
  }
});

const renderNucleon = (node: ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

const renderModal = (props: Partial<ModalProps> = {}) =>
  renderNucleon(
    <Modal open title="Edit record" {...props}>
      {props.children ?? <p>Body</p>}
    </Modal>,
  );

const dialog = () => screen.queryByRole('dialog');
const pressEscape = () =>
  fireEvent.keyDown(document.activeElement ?? document.body, {
    key: 'Escape',
  });

describe('NucleonModal.map', () => {
  it('documents every legacy prop', () => {
    const documented = MAPPING.map((row) => row.was).join(' ');
    for (const prop of [
      'open',
      'onCancel',
      'afterClose',
      'destroyOnClose',
      'size',
      'centered',
      'blank',
      'title',
      'description',
      'headerActions',
      'titleContainerStyle',
      'closable',
      'closeButtonAriaLabel',
      'headerTabProps',
      'headerBottomBar',
      'footer',
      'onOk',
      'texts',
      'okText',
      'cancelText',
      'okType',
      'okButtonProps',
      'cancelButtonProps',
      'okButton',
      'cancelButton',
      'CustomFooterButton',
      'prefix',
      'infix',
      'suffix',
      'maskClosable',
      'children',
      'bodyStyle',
      'bodyFullWidth',
      'bodyBackground',
      'maxViewportHeight',
      'disableScrollbar',
      'bodyScrollRef',
      'initialFocusRef',
      'ariaLabel',
      'zIndex',
      'getContainer',
      'className',
    ]) {
      expect(documented).toContain(prop);
    }
  });

  it('maps the legacy sizes to Nucleon placements and widths', () => {
    expect(geometryFor({})).toEqual({ placement: 'normal', width: 520 });
    expect(geometryFor({ size: 'medium' })).toEqual({
      placement: 'normal',
      width: 792,
    });
    expect(geometryFor({ size: 'large' })).toEqual({
      placement: 'normal',
      width: 1044,
    });
    expect(geometryFor({ size: 'extraLarge' })).toEqual({
      placement: 'normal',
      width: 1280,
    });
    expect(geometryFor({ size: 'fullSize' })).toEqual({ placement: 'full' });
    expect(geometryFor({ size: 'fullScreen' })).toEqual({ placement: 'full' });
  });

  it('makes a small blank or centered modal a prompt, and only a small one', () => {
    expect(geometryFor({ blank: true })).toEqual({
      placement: 'prompt',
      width: 520,
    });
    expect(geometryFor({ size: 'small', centered: true })).toEqual({
      placement: 'prompt',
      width: 520,
    });
    expect(geometryFor({ size: 'medium', centered: true })).toEqual({
      placement: 'normal',
      width: 792,
    });
    expect(geometryFor({ size: 'medium', blank: true })).toEqual({
      placement: 'normal',
      width: 792,
    });
  });

  it('turns maxViewportHeight into a max-height', () => {
    expect(maxHeightFor(undefined)).toBeUndefined();
    expect(maxHeightFor(true)).toBe('80vh');
    expect(maxHeightFor(60)).toBe('60vh');
  });

  it('notes the props Nucleon drops, and only when they matter', () => {
    expect(compatNotes({})).toEqual([]);
    expect(
      compatNotes({
        bodyBackground: 'white',
        destroyOnClose: true,
        centered: true,
      }),
    ).toEqual([]);
    expect(
      compatNotes({
        size: 'large',
        centered: true,
        bodyBackground: 'grey',
        disableScrollbar: true,
        destroyOnClose: false,
      }).map((note) => note.prop),
    ).toEqual([
      'centered',
      'bodyBackground',
      'disableScrollbar',
      'destroyOnClose',
    ]);
  });
});

describe('NucleonModal', () => {
  it('keeps the DOM contract the legacy modal keeps', () => {
    const props: ModalProps = { open: true, title: 'Edit record' };
    const contract = (design: 'legacy' | 'nucleon') =>
      checkDesignContract({
        name: 'modal',
        Component: Modal as never,
        props,
        builtInTestIds: ['modal-title', 'modal-footer', 'modal-close'],
        designs: [design],
      }).map((violation) => violation.replace(`[${design}] `, ''));

    // The ref is the scroll handle in both designs, not an element.
    expect(contract('nucleon')).toEqual(contract('legacy'));
  });

  it('renders a Nucleon dialog with the legacy hooks on it', () => {
    renderModal({
      className: 'mine',
      style: { marginTop: 7 },
      onCancel: vi.fn(),
    });

    const popup = screen.getByTestId('ds-modal');
    expect(popup).toBe(dialog());
    expect(popup).toHaveAttribute('data-slot', 'dialog-content');
    expect(popup).toHaveAttribute('data-placement', 'normal');
    expect(popup).toHaveClass('ds-modal', 'ds-modal-dialog', 'mine');
    expect(popup).toHaveAttribute('data-visible', 'true');
    expect(popup.style.marginTop).toBe('7px');
    expect(screen.getByTestId('modal-title')).toHaveTextContent('Edit record');
    expect(popup).toHaveAccessibleName('Edit record');
    expect(screen.getByText('Body')).toBeInTheDocument();
  });

  it('marks a fullScreen modal and fills the window', () => {
    renderModal({ size: 'fullScreen' });

    expect(dialog()).toHaveClass('ds-modal-fullscreen');
    expect(dialog()).toHaveAttribute('data-placement', 'full');
  });

  it('renders nothing while closed', () => {
    renderModal({ open: false });

    expect(dialog()).toBeNull();
  });

  it('renders the default footer, in the legacy order, wired to onOk and onCancel', () => {
    const onOk = vi.fn();
    const onCancel = vi.fn();
    renderModal({
      onOk,
      onCancel,
      prefix: <span>prefix</span>,
      infix: <span>infix</span>,
      suffix: <span>suffix</span>,
      texts: { okButton: 'Save', cancelButton: 'Discard' },
    });

    const footer = screen.getByTestId('modal-footer');
    expect(footer.textContent).toBe('prefixDiscardinfixSavesuffix');
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onOk).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: 'Discard' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it('disables a button whose handler is missing, as legacy', () => {
    renderModal({ okText: 'Save' });

    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Cancel' })).toBeDisabled();
  });

  it('renders a custom footer as given, and none for footer={null}', () => {
    const { unmount } = renderModal({ footer: <span>my footer</span> });
    expect(screen.getByText('my footer')).toBeInTheDocument();
    expect(screen.queryByTestId('modal-footer')).toBeNull();
    unmount();

    renderModal({ footer: null });
    expect(screen.queryByTestId('modal-footer')).toBeNull();
    expect(screen.queryByRole('button', { name: 'Apply' })).toBeNull();
  });

  it('asks onCancel from the ×, which keeps the legacy hooks and name', () => {
    const onCancel = vi.fn();
    renderModal({ onCancel });

    const close = screen.getByTestId('modal-close');
    expect(close).toHaveClass('close-modal');
    expect(close).toHaveAccessibleName('Close');
    fireEvent.click(close);

    expect(onCancel).toHaveBeenCalledTimes(1);
    // Visibility belongs to `open`.
    expect(dialog()).toBeInTheDocument();
  });

  it('names the × with closeButtonAriaLabel', () => {
    renderModal({ onCancel: vi.fn(), closeButtonAriaLabel: 'Dismiss' });

    expect(screen.getByTestId('modal-close')).toHaveAccessibleName('Dismiss');
  });

  it('shows no × without onCancel or with closable={false}', () => {
    const { unmount } = renderModal();
    expect(screen.queryByTestId('modal-close')).toBeNull();
    unmount();

    renderModal({ onCancel: vi.fn(), closable: false });
    expect(screen.queryByTestId('modal-close')).toBeNull();
  });

  it('asks onCancel on Escape only when closable', () => {
    const onCancel = vi.fn();
    const { unmount } = renderModal({ onCancel });
    pressEscape();
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(dialog()).toBeInTheDocument();
    unmount();

    const refused = vi.fn();
    renderModal({ onCancel: refused, closable: false });
    pressEscape();
    expect(refused).not.toHaveBeenCalled();
    expect(dialog()).toBeInTheDocument();
  });

  it('fires afterClose when open goes from true to false', () => {
    const afterClose = vi.fn();
    const { rerender } = renderModal({ afterClose });
    expect(afterClose).not.toHaveBeenCalled();

    rerender(
      <Modal open={false} title="Edit record" afterClose={afterClose}>
        <p>Body</p>
      </Modal>,
    );
    expect(afterClose).toHaveBeenCalledTimes(1);
  });

  it('closes itself when there is no onCancel to ask', async () => {
    const afterClose = vi.fn();
    renderModal({ afterClose });

    await act(() => closeAllOverlays({ kinds: ['modal'] }));

    expect(dialog()).toBeNull();
    expect(afterClose).toHaveBeenCalledTimes(1);
  });

  it('runs onCancel from closeAllOverlays', async () => {
    const onCancel = vi.fn();
    renderModal({ onCancel });

    await act(() => closeAllOverlays({ kinds: ['modal'] }));

    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onCancel.mock.calls[0][0].target).toBe(dialog());
  });

  it('renders a small blank modal as a prompt with its × in the corner', () => {
    renderModal({ title: undefined, blank: true, onCancel: vi.fn() });

    expect(dialog()).toHaveAttribute('data-placement', 'prompt');
    expect(screen.queryByTestId('modal-title')).toBeNull();
    expect(screen.getByTestId('modal-close')).toBeInTheDocument();
  });

  it('renders header actions before the ×', () => {
    renderModal({
      onCancel: vi.fn(),
      headerActions: <button type="button">Help</button>,
    });

    const help = screen.getByRole('button', { name: 'Help' });
    const close = screen.getByTestId('modal-close');
    expect(
      help.compareDocumentPosition(close) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('renders the header tabs and bottom bar under the header', () => {
    renderModal({
      headerTabProps: {
        tabs: [{ label: 'General' }, { label: 'Advanced' }],
        activeTab: 0,
      },
      headerBottomBar: <div>bottom bar</div>,
    });

    expect(screen.getAllByText('General')[0]).toBeInTheDocument();
    expect(screen.getByText('bottom bar')).toBeInTheDocument();
  });

  it('names the dialog with ariaLabel when it has no title', () => {
    renderModal({ title: undefined, ariaLabel: 'Settings' });

    expect(dialog()).toHaveAccessibleName('Settings');
  });

  it('describes the dialog with its description', () => {
    renderModal({ description: 'One line' });

    expect(dialog()).toHaveAccessibleDescription('One line');
  });

  it('applies bodyStyle and bodyFullWidth to the body', () => {
    renderModal({
      bodyFullWidth: true,
      bodyStyle: { minHeight: 100 },
      children: <p data-testid="content">Body</p>,
    });

    const body = screen
      .getByTestId('content')
      .closest<HTMLElement>('[data-slot="dialog-body"]');
    expect(body?.style.padding).toBe('0px');
    expect(body?.style.minHeight).toBe('100px');
  });

  it('caps the dialog with maxViewportHeight', () => {
    renderModal({ maxViewportHeight: 60 });

    expect(dialog()?.style.maxHeight).toBe('60vh');
  });

  it('points bodyScrollRef and the scroll handle at the body viewport', () => {
    const bodyScrollRef = createRef<HTMLDivElement>() as {
      current: HTMLDivElement | null;
    };
    const ref = createRef<ModalRef>();
    renderNucleon(
      <Modal open title="Edit" ref={ref} bodyScrollRef={bodyScrollRef}>
        <p data-testid="content">Body</p>
      </Modal>,
    );

    const viewport = bodyScrollRef.current;
    expect(viewport).toContainElement(screen.getByTestId('content'));
    const scrollTo = vi.fn();
    if (viewport) {
      viewport.scrollTo = scrollTo;
    }
    ref.current?.scrollToTop();
    expect(scrollTo).toHaveBeenCalledWith(0, 0);
  });

  it('focuses the dialog itself on open, or initialFocusRef', async () => {
    const { unmount } = renderModal({ onOk: vi.fn(), onCancel: vi.fn() });
    await waitFor(() => expect(dialog()).toHaveFocus());
    unmount();

    const initialFocusRef = createRef<HTMLInputElement>();
    renderModal({
      initialFocusRef,
      children: <input aria-label="Search" ref={initialFocusRef} />,
    });
    await waitFor(() =>
      expect(screen.getByRole('textbox', { name: 'Search' })).toHaveFocus(),
    );
  });

  it('stacks in a host carrying an explicit zIndex', () => {
    renderModal({ zIndex: 2000 });

    const host = dialog()?.closest<HTMLElement>('[data-ds-layer-host]');
    expect(host).toHaveAttribute('data-ds-layer-host', 'dialog');
    expect(host?.style.getPropertyValue('--nc-dialog-z-index')).toBe('2000');
  });

  it('keeps the bridge lift when nothing sets a zIndex', () => {
    renderModal();

    expect(dialog()?.closest('[data-ds-layer-host]')).toBeNull();
  });

  it('stacks a modal opened inside another one step above it', () => {
    renderNucleon(
      <Modal open title="Outer" zIndex={3000}>
        <Modal open title="Inner">
          <p>Inner body</p>
        </Modal>
      </Modal>,
    );

    const inner = screen.getByText('Inner body').closest('[role="dialog"]');
    const host = inner?.closest<HTMLElement>('[data-ds-layer-host]');
    expect(host?.style.getPropertyValue('--nc-dialog-z-index')).toBe('3002');
  });

  it('warns about a grey body once', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    renderModal({ bodyBackground: 'grey' });

    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('bodyBackground'),
    );
    warn.mockRestore();
  });
});

describe('ModalFooter under nucleon', () => {
  it('renders only the buttons, in a Nucleon Actions row', () => {
    const onOk = vi.fn();
    renderNucleon(<ModalFooter onOk={onOk} okText="Save" />);

    const footer = screen.getByTestId('modal-footer');
    expect(footer).toHaveAttribute('data-slot', 'actions');
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));
    expect(onOk).toHaveBeenCalledTimes(1);
  });

  it('renders a footer node as given, and nothing for null', () => {
    const { unmount } = renderNucleon(
      <ModalFooter footer={<span>mine</span>} />,
    );
    expect(screen.getByText('mine')).toBeInTheDocument();
    unmount();

    const { container } = renderNucleon(<ModalFooter footer={null} />);
    expect(container).toBeEmptyDOMElement();
  });
});
