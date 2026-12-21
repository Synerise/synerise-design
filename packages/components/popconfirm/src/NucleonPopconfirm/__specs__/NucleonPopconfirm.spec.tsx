import { act, fireEvent, screen } from '@testing-library/react';
import React, { createRef, type ReactNode } from 'react';

import { closeAllOverlays, useDesign } from '@synerise/ds-core';
import {
  checkDesignContract,
  renderWithProvider,
} from '@synerise/ds-core/testing';
import Icon, { CloseM, WarningFillM } from '@synerise/ds-icon';

import Popconfirm from '../../index';
import type { PopconfirmProps } from '../../Popconfirm.types';
import {
  guessNativeButton,
  layerClassName,
  MAPPING,
  openChangeAction,
  opensOnPress,
  pressOnlyTriggers,
  splitOverlayStyle,
} from '../NucleonPopconfirm.map';

// The carousel is the one legacy sub-part: it reports the design it renders in.
vi.mock('@synerise/ds-carousel', () => ({
  default: ({ children }: { children: ReactNode }) => (
    <div data-testid="carousel" data-design={useDesign()}>
      {children}
    </div>
  ),
}));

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

const renderPopconfirm = (props: Partial<PopconfirmProps> = {}) =>
  renderNucleon(
    <Popconfirm title="Delete it?" okText="Yes" cancelText="No" {...props}>
      {props.children ?? <button type="button">Delete</button>}
    </Popconfirm>,
  );

const trigger = () => screen.getByTestId('popover-popconfirm-trigger');
const layer = () => screen.queryByTestId('popover-popconfirm-content');
const openByClick = () => fireEvent.click(trigger());

describe('NucleonPopconfirm.map', () => {
  it('documents every legacy prop and export', () => {
    const documented = MAPPING.map((row) => row.was).join(' ');
    for (const prop of [
      'title',
      'icon',
      'closeIcon',
      'description',
      'withLink',
      'images',
      'imagesAutoplay',
      'imagesAutoplaySpeed',
      'okText',
      'cancelText',
      'okType',
      'okButtonProps',
      'cancelButtonProps',
      'onConfirm',
      'onCancel',
      'hideButtons',
      'buttonsAlign',
      'titlePadding',
      'placement',
      'offsetConfig',
      'flipConfig',
      'shiftConfig',
      'getPopupContainer',
      'zIndex',
      'trigger',
      'open',
      'onOpenChange',
      'staticVisible',
      'disabled',
      'asChild',
      'overlayClassName',
      'overlayStyle',
      'ConfirmMessage',
    ]) {
      expect(documented).toContain(prop);
    }
  });

  it('opens on press unless the trigger list is empty', () => {
    expect(opensOnPress(undefined)).toBe(true);
    expect(opensOnPress('click')).toBe(true);
    expect(opensOnPress(['hover'])).toBe(true);
    expect(opensOnPress([])).toBe(false);
    expect(pressOnlyTriggers(['click', 'hover', 'focus'])).toEqual([
      'hover',
      'focus',
    ]);
    expect(pressOnlyTriggers('click')).toEqual([]);
  });

  it('keeps the legacy reaction to each way of opening and closing', () => {
    const press = { pressOpens: true };
    expect(openChangeAction('trigger-press', press)).toBe('update');
    expect(openChangeAction('trigger-press', { pressOpens: false })).toBe(
      'ignore',
    );
    expect(openChangeAction('outside-press', press)).toBe('update');
    expect(openChangeAction('escape-key', press)).toBe('update');
    expect(openChangeAction('focus-out', press)).toBe('update');
    expect(openChangeAction('close-press', press)).toBe('close-silently');
    const fixed = { pressOpens: true, staticVisible: true };
    expect(openChangeAction('outside-press', fixed)).toBe('ignore');
    expect(openChangeAction('escape-key', fixed)).toBe('ignore');
    expect(openChangeAction('trigger-press', fixed)).toBe('update');
  });

  it('turns a px overlayStyle width into the width prop', () => {
    expect(splitOverlayStyle({ width: 284, maxWidth: 284 })).toEqual({
      width: 284,
      style: { maxWidth: 284 },
    });
    expect(splitOverlayStyle({ width: '300px' })).toEqual({
      width: 300,
      style: {},
    });
    expect(splitOverlayStyle({ width: '50%' })).toEqual({
      style: { width: '50%' },
    });
    expect(splitOverlayStyle({ maxWidth: 400 })).toEqual({
      style: { maxWidth: 400 },
    });
    expect(splitOverlayStyle(undefined)).toEqual({ style: undefined });
  });

  it('guesses whether the trigger is a native button', () => {
    expect(guessNativeButton(<button type="button" />)).toBe(true);
    expect(guessNativeButton(<span />)).toBe(false);
    expect(guessNativeButton(<Icon component={<CloseM />} />)).toBe(false);
    expect(guessNativeButton('text')).toBe(false);
    expect(layerClassName('mine')).toBe('ds-popconfirm mine');
    expect(layerClassName()).toBe('ds-popconfirm');
  });
});

describe('NucleonPopconfirm', () => {
  it('keeps the legacy DOM contract (no new violation)', () => {
    const props = {
      title: 'Delete it?',
      children: <button type="button">Delete</button>,
    };
    const legacy = checkDesignContract({
      name: 'popconfirm',
      Component: Popconfirm,
      props,
      statics: ['ConfirmMessage'],
      designs: ['legacy'],
    }).map((violation) => violation.replace('[legacy] ', ''));
    const nucleon = checkDesignContract({
      name: 'popconfirm',
      Component: Popconfirm,
      props,
      statics: ['ConfirmMessage'],
      designs: ['nucleon'],
    }).map((violation) => violation.replace('[nucleon] ', ''));

    expect(nucleon).toEqual(legacy);
  });

  it('renders the trigger with its legacy hooks and the ref on it', () => {
    const ref = createRef<HTMLElement>();
    renderNucleon(
      <Popconfirm ref={ref} title="Delete it?">
        <button type="button">Delete</button>
      </Popconfirm>,
    );

    expect(trigger()).toBe(ref.current);
    expect(trigger().tagName).toBe('BUTTON');
    expect(trigger()).toHaveAttribute('data-popover-trigger', 'true');
    expect(trigger()).not.toHaveAttribute('role');
    expect(layer()).toBeNull();
  });

  it('keeps a trigger child’s own data-testid, as legacy did', () => {
    renderNucleon(
      <Popconfirm title="Delete it?">
        <button type="button" data-testid="mine">
          Delete
        </button>
      </Popconfirm>,
    );

    expect(screen.getByTestId('mine')).toHaveAttribute(
      'data-popover-trigger',
      'true',
    );
  });

  it('wraps a non-element child, or asChild={false}, in a keyboard-reachable span', () => {
    renderNucleon(
      <Popconfirm title="Delete it?" asChild={false}>
        <button type="button">Delete</button>
      </Popconfirm>,
    );

    expect(trigger().tagName).toBe('SPAN');
    expect(trigger()).toHaveAttribute('role', 'button');
    expect(trigger()).toHaveAttribute('tabindex', '0');
  });

  it('makes a non-button component trigger keyboard-reachable once mounted', () => {
    const Box = React.forwardRef<HTMLDivElement, { children: ReactNode }>(
      (props, ref) => <div ref={ref} {...props} />,
    );
    renderNucleon(
      <Popconfirm title="Delete it?">
        <Box>Delete</Box>
      </Popconfirm>,
    );

    expect(trigger().tagName).toBe('DIV');
    expect(trigger()).toHaveAttribute('role', 'button');
    expect(trigger()).toHaveAttribute('tabindex', '0');
  });

  it('opens a Nucleon Popover on click with the legacy hooks on the layer', () => {
    const onOpenChange = vi.fn();
    renderPopconfirm({
      description: 'It cannot be undone.',
      overlayClassName: 'mine',
      onOpenChange,
    });
    openByClick();

    const content = layer();
    expect(content).toHaveAttribute('data-slot', 'popover-content');
    expect(content).toHaveAttribute('data-popover-content', 'true');
    expect(content).toHaveClass('ds-popconfirm', 'mine');
    expect(screen.getByRole('heading', { name: 'Delete it?' })).toBeInTheDocument();
    expect(content).toHaveAccessibleDescription('It cannot be undone.');
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
  });

  it('opens above its trigger by default, and where placement says', () => {
    const { unmount } = renderPopconfirm();
    openByClick();
    expect(layer()).toHaveAttribute('data-side', 'top');
    unmount();

    renderPopconfirm({ placement: 'bottomRight' });
    openByClick();
    expect(layer()).toHaveAttribute('data-side', 'bottom');
    expect(layer()).toHaveAttribute('data-align', 'end');
  });

  it('confirms and cancels through ds-buttons, closing without onOpenChange', () => {
    const onConfirm = vi.fn();
    const onCancel = vi.fn();
    const onOpenChange = vi.fn();
    const okClick = vi.fn();
    renderPopconfirm({
      onConfirm,
      onCancel,
      onOpenChange,
      okButtonProps: { 'data-testid': 'ok', onClick: okClick },
    } as Partial<PopconfirmProps>);

    openByClick();
    onOpenChange.mockClear();
    fireEvent.click(screen.getByTestId('ok'));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(okClick).toHaveBeenCalledTimes(1);
    expect(onOpenChange).not.toHaveBeenCalled();

    openByClick();
    onOpenChange.mockClear();
    fireEvent.click(screen.getByRole('button', { name: 'No' }));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('renders Cancel (secondary) then OK (okType) as ds-buttons in the footer', () => {
    renderPopconfirm({ okType: 'danger' });
    openByClick();

    const footer = layer()?.querySelector('[data-slot="popover-footer"]');
    const buttons = [...(footer?.querySelectorAll('button') ?? [])];
    expect(buttons.map((button) => button.textContent)).toEqual(['No', 'Yes']);
    // ds-button's Nucleon adapter turns type="danger" into its destructive variant.
    expect(
      buttons.map((button) => button.getAttribute('data-variant')),
    ).toEqual(['secondary', 'destructive']);
  });

  it('hides the footer with hideButtons', () => {
    renderPopconfirm({ hideButtons: true });
    openByClick();

    expect(screen.queryByRole('button', { name: 'Yes' })).toBeNull();
  });

  it('closes on Escape with onOpenChange(false), unless staticVisible', () => {
    const onOpenChange = vi.fn();
    const { unmount } = renderPopconfirm({ onOpenChange });
    openByClick();
    fireEvent.keyDown(layer() as HTMLElement, { key: 'Escape' });
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    unmount();

    renderPopconfirm({ staticVisible: true });
    openByClick();
    fireEvent.keyDown(layer() as HTMLElement, { key: 'Escape' });
    expect(layer()).not.toBeNull();
  });

  it('turns closeIcon into a labelled close button that closes without onOpenChange', () => {
    const onOpenChange = vi.fn();
    renderPopconfirm({
      closeIcon: <Icon component={<CloseM />} />,
      onOpenChange,
    });
    openByClick();
    onOpenChange.mockClear();

    const close = screen.getByRole('button', { name: 'Close' });
    expect(close.querySelector('[data-slot="icon"]')).not.toBeNull();
    fireEvent.click(close);
    expect(onOpenChange).not.toHaveBeenCalled();
  });

  it('puts a legacy Icon into the header’s icon box', () => {
    renderPopconfirm({ icon: <Icon component={<WarningFillM />} /> });
    openByClick();

    const box = layer()?.querySelector('[data-slot="popover-icon"]');
    expect(box?.querySelector('[data-slot="icon"]')).not.toBeNull();
  });

  it('keeps withLink and renders the images in a legacy carousel', () => {
    renderPopconfirm({
      description: 'Text',
      withLink: <a href="#more">More</a>,
      images: ['a.png', 'b.png'],
    });
    openByClick();

    expect(screen.getByRole('link', { name: 'More' })).toBeInTheDocument();
    const carousel = screen.getByTestId('carousel');
    expect(carousel).toHaveAttribute('data-design', 'legacy');
    expect(carousel.querySelectorAll('img')).toHaveLength(2);
  });

  it('opens only from open with trigger={[]}, and open syncs one way', () => {
    const { rerender } = renderNucleon(
      <Popconfirm title="Delete it?" trigger={[]}>
        <button type="button">Delete</button>
      </Popconfirm>,
    );
    openByClick();
    expect(layer()).toBeNull();

    rerender(
      <Popconfirm title="Delete it?" trigger={[]} open>
        <button type="button">Delete</button>
      </Popconfirm>,
    );
    expect(layer()).not.toBeNull();

    rerender(
      <Popconfirm title="Delete it?" trigger={[]} open={false}>
        <button type="button">Delete</button>
      </Popconfirm>,
    );
    expect(layer()).not.toBeNull();
  });

  it('renders only the children when disabled', () => {
    renderPopconfirm({ disabled: true });

    expect(screen.getByRole('button', { name: 'Delete' })).not.toHaveAttribute(
      'data-popover-trigger',
    );
  });

  it('mounts the layer in the getPopupContainer element', () => {
    const host = document.createElement('section');
    document.body.appendChild(host);
    renderPopconfirm({ getPopupContainer: () => host });
    openByClick();

    expect(host.contains(layer())).toBe(true);
    host.remove();
  });

  it('stacks the layer at zIndex through a layer host, inside getPopupContainer', () => {
    const host = document.createElement('section');
    document.body.appendChild(host);
    renderPopconfirm({ zIndex: 1234, getPopupContainer: () => host });
    openByClick();

    const layerHost = layer()?.closest<HTMLElement>('[data-ds-layer-host="popup"]');
    expect(layerHost).not.toBeNull();
    expect(layerHost?.style.getPropertyValue('--nc-popup-z-index')).toBe('1234');
    expect(host.contains(layerHost ?? null)).toBe(true);
    host.remove();
  });

  it('adds no layer host without zIndex', () => {
    renderPopconfirm();
    openByClick();

    expect(layer()?.closest('[data-ds-layer-host]')).toBeNull();
  });

  it('sets the width from overlayStyle and keeps its other keys', () => {
    renderPopconfirm({ overlayStyle: { width: 284, minWidth: 200 } });
    openByClick();

    expect(layer()?.style.getPropertyValue('--nc-popover-width')).toBe(
      '284px',
    );
    expect(layer()?.style.minWidth).toBe('200px');
  });

  it('closes through closeAllOverlays with onOpenChange(false)', async () => {
    const onOpenChange = vi.fn();
    renderPopconfirm({ onOpenChange });
    openByClick();

    await act(() => closeAllOverlays({ kinds: ['popconfirm'] }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it('warns once for what it drops', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    renderPopconfirm({
      buttonsAlign: 'left',
      trigger: 'hover',
      flipConfig: { enabled: false },
    });

    const messages = warn.mock.calls.map((call) => String(call[0])).join('\n');
    expect(messages).toContain('buttonsAlign');
    expect(messages).toContain('trigger="hover"');
    expect(messages).toContain('flipConfig');
    warn.mockRestore();
  });
});
