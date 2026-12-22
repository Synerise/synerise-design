import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import React from 'react';

import {
  closeAllOverlays,
  designCompatWarning,
  OVERLAY_Z_INDEX_STEP,
  OverlayZIndexProvider,
  theme,
} from '@synerise/ds-core';
import {
  checkDesignContract,
  renderWithProvider,
} from '@synerise/ds-core/testing';

import Drawer from '../../Drawer';
import type { DrawerProps } from '../../Drawer.types';
import {
  dialogLabel,
  isModalDrawer,
  MAPPING,
  rootClassName,
  toDialogWidth,
} from '../NucleonDrawer.map';

vi.mock('@synerise/ds-core', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@synerise/ds-core')>()),
  designCompatWarning: vi.fn(),
}));

const renderNucleon = (node: React.ReactNode) =>
  renderWithProvider(node, undefined, { design: 'nucleon' });

const TestDrawer = (props: Partial<DrawerProps>) => (
  <Drawer open width={400} placement="right" {...props}>
    <Drawer.DrawerHeader data-testid="header">
      <Drawer.DrawerHeaderBar data-testid="header-bar">
        <Drawer.DrawerHeaderBack data-testid="back">‹</Drawer.DrawerHeaderBack>
        <h4>Example drawer</h4>
        <button type="button">Close</button>
      </Drawer.DrawerHeaderBar>
    </Drawer.DrawerHeader>
    <Drawer.DrawerBody data-testid="body">
      <Drawer.DrawerContent data-testid="content">
        <p>Content</p>
      </Drawer.DrawerContent>
    </Drawer.DrawerBody>
  </Drawer>
);

const host = () => document.querySelector('.ds-drawer-host') as HTMLElement;

describe('Drawer under design="nucleon": the modal drawer', () => {
  it('renders Nucleon’s drawer inside the legacy root classes the locators select on', () => {
    renderNucleon(<TestDrawer title="Details" />);
    const dialog = screen.getByRole('dialog');

    expect(dialog.getAttribute('data-slot')).toBe('dialog-content');
    expect(dialog.getAttribute('data-placement')).toBe('drawer');
    expect(dialog.getAttribute('aria-label')).toBe('Details');
    // div.ds-drawer-open [role=dialog] and div.ds-drawer-open div.ds-drawer-body
    expect(dialog.closest('div.ds-drawer-open[data-visible="true"]')).toBe(
      host(),
    );
    expect(
      host().querySelector('div.ds-drawer-body')?.textContent,
    ).toContain('Content');
    expect(dialog.classList.contains('ds-drawer')).toBe(true);
    expect(dialog.classList.contains('ds-drawer-right')).toBe(true);
  });

  it('meets the design contract on the panel', () => {
    expect(
      checkDesignContract({
        name: 'drawer',
        Component: Drawer,
        props: { open: true, children: 'Content' },
        statics: [
          'DrawerBody',
          'DrawerContent',
          'DrawerHeader',
          'DrawerHeaderBack',
          'DrawerHeaderBar',
          'DrawerHeaderWithoutPadding',
        ],
        designs: ['nucleon'],
      }),
    ).toEqual([]);
  });

  it('meets the design contract in place, without a mask', () => {
    expect(
      checkDesignContract({
        name: 'drawer',
        Component: Drawer,
        props: { open: true, mask: false, getContainer: false },
        designs: ['nucleon'],
      }),
    ).toEqual([]);
  });

  it('puts className, style and data-* on the panel', () => {
    renderNucleon(
      <TestDrawer
        className="custom"
        style={{ marginTop: '56px' }}
        data-testid="drawer"
      />,
    );
    const panel = screen.getByTestId('drawer');

    expect(panel).toBe(screen.getByRole('dialog'));
    expect(panel.classList.contains('custom')).toBe(true);
    expect(panel.classList.contains('ds-drawer-content-wrapper')).toBe(true);
    expect(panel.style.marginTop).toBe('56px');
  });

  it('sets the width in px, or a CSS length through the width variable', () => {
    const { rerender } = renderNucleon(<TestDrawer width={676} />);
    expect(
      screen.getByRole('dialog').style.getPropertyValue('--nc-dialog-width'),
    ).toBe('676px');

    rerender(<TestDrawer width="min(676px, 100%)" />);
    expect(
      screen.getByRole('dialog').style.getPropertyValue('--nc-dialog-width'),
    ).toBe('min(676px, 100%)');
  });

  it('names the dialog by aria-labelledby first', () => {
    renderNucleon(
      <TestDrawer title="Title" aria-label="Label" aria-labelledby="heading" />,
    );
    const dialog = screen.getByRole('dialog');

    expect(dialog.getAttribute('aria-labelledby')).toBe('heading');
    expect(dialog.hasAttribute('aria-label')).toBe(false);
  });

  it('focuses the panel on open, as the legacy drawer does', async () => {
    renderNucleon(<TestDrawer />);

    await waitFor(() =>
      expect(document.activeElement).toBe(screen.getByRole('dialog')),
    );
  });

  it('warns that an explicit destroyOnClose={false} cannot keep the content', () => {
    renderNucleon(<TestDrawer destroyOnClose={false} />);

    expect(designCompatWarning).toHaveBeenCalledWith(
      'ds-drawer',
      'destroyOnClose',
      expect.any(String),
    );
  });

  it('calls onClose on Escape, unless keyboard is off', async () => {
    const onClose = vi.fn();
    const { rerender } = renderNucleon(<TestDrawer onClose={onClose} />);

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));

    rerender(<TestDrawer onClose={onClose} keyboard={false} />);
    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Escape' });

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('dialog')).toBeTruthy();
  });

  it('closes through closeAllOverlays', async () => {
    const onClose = vi.fn();
    renderNucleon(<TestDrawer onClose={onClose} />);

    await act(async () => {
      await closeAllOverlays();
    });

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('unmounts when closed and reports both transitions', async () => {
    const afterVisibleChange = vi.fn();
    const { rerender } = renderNucleon(
      <TestDrawer open={false} afterVisibleChange={afterVisibleChange} />,
    );
    expect(host()).toBeNull();

    rerender(<TestDrawer open afterVisibleChange={afterVisibleChange} />);
    await waitFor(() => expect(afterVisibleChange).toHaveBeenCalledWith(true));

    rerender(
      <TestDrawer open={false} afterVisibleChange={afterVisibleChange} />,
    );
    await waitFor(() =>
      expect(afterVisibleChange).toHaveBeenLastCalledWith(false),
    );
    await waitFor(() => expect(host()).toBeNull());
  });

  it('keeps the legacy overlay stack: an explicit zIndex, or one step above its parent', () => {
    const { rerender } = renderNucleon(<TestDrawer />);
    expect(host().style.getPropertyValue('--nc-dialog-z-index')).toBe('');

    rerender(<TestDrawer zIndex={1234} />);
    expect(host().style.getPropertyValue('--nc-dialog-z-index')).toBe('1234');

    const parent = Number.parseInt(theme.variables['zindex-modal'], 10);
    rerender(
      <OverlayZIndexProvider value={parent}>
        <TestDrawer />
      </OverlayZIndexProvider>,
    );
    expect(host().style.getPropertyValue('--nc-dialog-z-index')).toBe(
      String(parent + OVERLAY_Z_INDEX_STEP),
    );
  });

  it('portals into what getContainer returns', () => {
    const container = document.createElement('section');
    document.body.appendChild(container);
    renderNucleon(<TestDrawer getContainer={() => container} />);

    expect(host().parentElement).toBe(container);
    container.remove();
  });

  it('warns that only the right-hand drawer exists', () => {
    renderNucleon(<TestDrawer placement="left" />);

    expect(designCompatWarning).toHaveBeenCalledWith(
      'ds-drawer',
      'placement',
      expect.any(String),
    );
    expect(screen.getByRole('dialog').getAttribute('data-placement')).toBe(
      'drawer',
    );
  });
});

describe('Drawer under design="nucleon": the non-modal drawer', () => {
  it('renders in place on a Nucleon surface, with the legacy root and no modal semantics', () => {
    const onClose = vi.fn();
    const { container } = renderNucleon(
      <TestDrawer
        mask={false}
        getContainer={false}
        className="inline"
        style={{ overflow: 'hidden' }}
        data-testid="drawer"
        aria-label="Steps"
        onClose={onClose}
      />,
    );
    const root = screen.getByTestId('drawer');
    const dialog = screen.getByRole('dialog');

    expect(container.contains(root)).toBe(true);
    expect(root.classList.contains('ds-drawer')).toBe(true);
    expect(root.classList.contains('inline')).toBe(true);
    expect(root.style.overflow).toBe('hidden');
    expect(dialog.hasAttribute('aria-modal')).toBe(false);
    expect(dialog.getAttribute('aria-label')).toBe('Steps');
    const surface = dialog.querySelector('[data-slot="surface"]');
    expect(surface?.classList.contains('ds-drawer-body')).toBe(true);
    expect(root.querySelector('[data-slot="scrim"]')).toBeNull();

    fireEvent.keyDown(root, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes on its scrim when it has a mask in place', () => {
    const onClose = vi.fn();
    renderNucleon(<TestDrawer getContainer={false} onClose={onClose} />);

    fireEvent.click(
      document.querySelector('.ds-drawer [data-slot="scrim"]') as HTMLElement,
    );
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('Drawer sub-components', () => {
  it('render Nucleon parts under design="nucleon"', () => {
    renderNucleon(<TestDrawer className="x" />);
    const header = screen.getByTestId('header');

    expect(header.getAttribute('data-slot')).toBe('surface-section');
    expect(header.nextElementSibling?.getAttribute('data-slot')).toBe(
      'separator',
    );
    expect(screen.getByTestId('content').getAttribute('data-slot')).toBe(
      'surface-section',
    );
    expect(
      screen.getByTestId('body').classList.contains('ds-drawer-scroll-body'),
    ).toBe(true);
    expect(
      screen.getByTestId('header-bar').classList.contains('ds-drawer-header-bar'),
    ).toBe(true);
    expect(
      screen.getByTestId('back').classList.contains('ds-drawer-header-back'),
    ).toBe(true);
  });

  it('stay the legacy styled parts under the legacy design', () => {
    renderWithProvider(<TestDrawer />);

    expect(screen.getByTestId('header').hasAttribute('data-slot')).toBe(false);
    expect(screen.getByTestId('content').hasAttribute('data-slot')).toBe(false);
  });

  it('take a styled() override and a ref', () => {
    const ref = React.createRef<HTMLDivElement>();
    renderNucleon(
      <Drawer.DrawerContent ref={ref} className="extra" data-testid="part" />,
    );

    expect(ref.current).toBe(screen.getByTestId('part'));
    expect(ref.current?.classList.contains('extra')).toBe(true);
  });
});

describe('NucleonDrawer.map', () => {
  it('builds the legacy root classes', () => {
    expect(rootClassName('right', true, 'x')).toBe(
      'ant-drawer ds-drawer ant-drawer-right ds-drawer-right ant-drawer-open ds-drawer-open x',
    );
    expect(rootClassName('left', false)).toBe(
      'ant-drawer ds-drawer ant-drawer-left ds-drawer-left',
    );
  });

  it('uses Nucleon’s modal drawer only for a portalled drawer with a mask', () => {
    expect(isModalDrawer({})).toBe(true);
    expect(isModalDrawer({ getContainer: () => document.body })).toBe(true);
    expect(isModalDrawer({ mask: false })).toBe(false);
    expect(isModalDrawer({ getContainer: false })).toBe(false);
  });

  it('turns the width into Dialog’s px or its width variable', () => {
    expect(toDialogWidth(480)).toEqual({ width: 480 });
    expect(toDialogWidth('50%')).toEqual({
      style: { '--nc-dialog-width': '50%' },
    });
  });

  it('picks the accessible name', () => {
    expect(dialogLabel({ title: 'T' })).toBe('T');
    expect(dialogLabel({ title: 'T', 'aria-label': 'L' })).toBe('L');
    expect(
      dialogLabel({ title: 'T', 'aria-labelledby': 'id' }),
    ).toBeUndefined();
  });

  it('lists every decision', () => {
    expect(MAPPING.length).toBeGreaterThan(10);
  });
});
