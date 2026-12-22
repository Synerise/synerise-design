import type { CSSProperties } from 'react';

import type { DrawerPlacement, DrawerProps } from '../Drawer.types';

export type Change = 'same' | 'renamed' | 'changed' | 'dropped';

/** The legacy root's class hooks, which call sites and end-to-end locators select on. */
export const rootClassName = (
  placement: DrawerPlacement,
  isOpen: boolean,
  className?: string,
): string =>
  [
    'ant-drawer',
    'ds-drawer',
    `ant-drawer-${placement}`,
    `ds-drawer-${placement}`,
    isOpen && 'ant-drawer-open',
    isOpen && 'ds-drawer-open',
    className,
  ]
    .filter(Boolean)
    .join(' ');

/**
 * The modal drawer's portal host: the open-state hooks end-to-end locators scope by
 * (`div.ds-drawer-open [role=dialog]`, `[data-visible=true] … .ds-drawer-body`).
 */
export const hostClassName = (isOpen: boolean): string =>
  isOpen ? 'ds-drawer-host ant-drawer-open ds-drawer-open' : 'ds-drawer-host';

/** The panel's class hooks (the legacy content wrapper's). */
export const PANEL_CLASS_NAME =
  'ant-drawer-content-wrapper ds-drawer-content-wrapper';

/** The box around the caller's content (the legacy body's hooks). */
export const BODY_CLASS_NAME = 'ant-drawer-body ds-drawer-body';

/**
 * Nucleon's modal drawer only when it is a portalled overlay with a mask; a drawer rendered in place
 * or without a mask is a panel over the page, which Dialog does not model.
 */
export const isModalDrawer = ({
  mask = true,
  getContainer,
}: Pick<DrawerProps, 'mask' | 'getContainer'>): boolean =>
  mask && getContainer !== false;

/**
 * Dialog's `width` takes a number of px; a CSS length (`min(676px, 100%)`) goes to the variable it
 * sets, `--nc-dialog-width`, which the drawer's width reads.
 */
export const toDialogWidth = (
  width: number | string,
): { width?: number; style?: CSSProperties } =>
  typeof width === 'number'
    ? { width }
    : { style: { '--nc-dialog-width': width } as CSSProperties };

/** The accessible name: the labelling element first, then aria-label, then the unrendered title. */
export const dialogLabel = ({
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledby,
  title,
}: Pick<DrawerProps, 'aria-label' | 'aria-labelledby' | 'title'>):
  | string
  | undefined => (ariaLabelledby ? undefined : (ariaLabel ?? title));

/** Every decision of the adapter, as the decision page records it. */
export const MAPPING: {
  was: string;
  now: string;
  change: Change;
  note: string;
}[] = [
  {
    was: 'Drawer (mask, portalled)',
    now: 'Dialog + DialogContent placement="drawer"',
    change: 'changed',
    note: 'Nucleon’s drawer: 12 px from the window edges, its scrim, focus trap, scroll lock and Escape.',
  },
  {
    was: 'Drawer (mask={false} or getContainer={false})',
    now: 'Surface kind="modal" in the legacy slide-in layout',
    change: 'changed',
    note: 'A panel over the page, not a dialog: the root and its position stay where the call site puts them.',
  },
  {
    was: 'open / visible, onClose',
    now: 'isOpen, onOpenChange',
    change: 'renamed',
    note: 'onClose gets the closing event; the drawer stays controlled.',
  },
  {
    was: 'maskClosable',
    now: '—',
    change: 'dropped',
    note: 'Nucleon’s drawer never closes on its scrim (it holds work); Escape and the caller’s close button close it.',
  },
  {
    was: 'keyboard',
    now: 'onOpenChange escape-key cancelled',
    change: 'same',
    note: 'keyboard={false} keeps the drawer open on Escape.',
  },
  {
    was: 'width',
    now: 'DialogContent width / --nc-dialog-width',
    change: 'same',
    note: 'A number is px; a CSS length goes to the width variable. The drawer never exceeds the window minus its margins.',
  },
  {
    was: 'placement left / top / bottom',
    now: 'placement="drawer" (right)',
    change: 'dropped',
    note: 'Nucleon has only the right-hand drawer; warned.',
  },
  {
    was: 'afterVisibleChange',
    now: 'Dialog onOpenChangeComplete',
    change: 'renamed',
    note: 'Called once the open or close transition ends.',
  },
  {
    was: 'destroyOnClose',
    now: '—',
    change: 'changed',
    note: 'Nucleon’s drawer always unmounts its content on close; an explicit destroyOnClose={false} warns.',
  },
  {
    was: 'zIndex, nesting in another overlay',
    now: '--nc-dialog-z-index on the root host',
    change: 'same',
    note: 'The stack of legacy overlays is kept, and overlays opened inside stack above it.',
  },
  {
    was: 'getContainer',
    now: 'the root host’s parent',
    change: 'same',
    note: 'The drawer portals into what it returns, else the body.',
  },
  {
    was: 'className, style, data-*',
    now: 'the panel, which is the root',
    change: 'changed',
    note: 'The panel takes the ref, the ds-drawer classes, className, style and data-*, so a call site’s offset or margin moves the panel; a host around it keeps ds-drawer-open and data-visible.',
  },
  {
    was: 'title, aria-label, aria-labelledby',
    now: 'DialogContent aria-label / aria-labelledby',
    change: 'same',
    note: 'title is still never rendered; it names the dialog when nothing else does.',
  },
  {
    was: 'Drawer.DrawerHeader',
    now: 'SurfaceSection + Separator',
    change: 'changed',
    note: 'The header strip at Nucleon’s padding, with its line under it.',
  },
  {
    was: 'Drawer.DrawerHeaderBar, DrawerHeaderBack, DrawerHeaderWithoutPadding',
    now: 'layout wrappers',
    change: 'changed',
    note: 'The title and its buttons on one line; the back button 8 px before the title.',
  },
  {
    was: 'Drawer.DrawerBody',
    now: 'the scrolling region',
    change: 'changed',
    note: 'Fills the drawer under the header and scrolls; the Surface supplies the fill.',
  },
  {
    was: 'Drawer.DrawerContent',
    now: 'SurfaceSection size="md"',
    change: 'changed',
    note: 'The content at Nucleon’s body padding.',
  },
];
